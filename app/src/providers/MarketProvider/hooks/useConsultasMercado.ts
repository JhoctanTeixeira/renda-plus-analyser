import { useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCotacao, fetchHistorico } from '../../../lib/mercado/brapi';
import { fetchSelic } from '../../../lib/mercado/selic';
import { toQuote } from '../../../lib/mercado/quote';
import { retryDelay, shouldRetry } from '../../../lib/http';
import { esperaAtePregao, esperaProximaCotacao, estaNoPregao } from '../../../lib/mercado/pregao';
import { VALIDADE_COTACAO_MS, VALIDADE_HISTORICO_MS } from '../types/MarketProvider.types';

// Consultas globais de mercado: cotação e histórico do ativo (com cache) e a Selic meta do Banco Central
const useConsultasMercado = (simbolo: string) => {
  // Selic meta: só exibida como sugestão, nunca usada sem o usuário escolher
  const selicQuery = useQuery({
    queryKey: ['bcb', 'selic'],
    queryFn: ({ signal }) => fetchSelic(signal),
    staleTime: VALIDADE_HISTORICO_MS,
    retry: 1,
  });

  const cotacao = useQuery({
    queryKey: ['brapi', 'cotacao', simbolo],
    queryFn: async ({ signal }) => toQuote(await fetchCotacao(simbolo, signal)),
    staleTime: VALIDADE_COTACAO_MS,
    // No pregão, a próxima consulta cai 10 s depois do minuto seguinte ao último negócio; fora dele, espera a abertura
    refetchInterval: (consulta) => {
      const agora = Date.now();
      if (!estaNoPregao(agora)) return esperaAtePregao(agora);
      return esperaProximaCotacao(consulta.state.data?.horarioUltimoNegocio ?? null, agora);
    },
    retry: shouldRetry,
    retryDelay,
  });
  const historico = useQuery({
    queryKey: ['brapi', 'historico', simbolo, '5y'],
    queryFn: ({ signal }) => fetchHistorico(simbolo, '5y', signal),
    // Espera a cotação terminar (ou falhar): duas requisições juntas recebem 429 da brapi
    enabled: cotacao.status !== 'pending',
    staleTime: VALIDADE_HISTORICO_MS,
    retry: shouldRetry,
    retryDelay,
  });
  // Lupa do ticker: sempre busca de novo a cotação; o histórico só no primeiro clique de cada ticker (depois segue o cache de 24h)
  const { refetch: recarregarCotacao } = cotacao;
  const { refetch: recarregarHistorico } = historico;
  const historicoJaRecarregado = useRef<Set<string>>(new Set());
  const recarregarCotacaoEHistoricoNaPrimeiraVez = useCallback(async () => {
    await recarregarCotacao();
    if (historicoJaRecarregado.current.has(simbolo)) return;
    historicoJaRecarregado.current.add(simbolo);
    await recarregarHistorico();
  }, [simbolo, recarregarCotacao, recarregarHistorico]);
  return {
    cotacao,
    historico,
    selic: selicQuery.data ?? null,
    recarregarPelaLupa: recarregarCotacaoEHistoricoNaPrimeiraVez,
  };
};

export { useConsultasMercado };
