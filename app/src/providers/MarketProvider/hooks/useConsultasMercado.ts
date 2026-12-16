import { useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCotacao, fetchHistorico } from '../../../lib/mercado/brapi';
import { fetchSelic } from '../../../lib/mercado/selic';
import { fetchDolar } from '../../../lib/mercado/dolar';
import { toQuote } from '../../../lib/mercado/quote';
import { retryDelay, shouldRetry } from '../../../lib/http';
import { esperaAtePregao, esperaProximaCotacao, estaNoPregao } from '../../../lib/mercado/pregao';
import { VALIDADE_COTACAO_MS, VALIDADE_DOLAR_MS, VALIDADE_HISTORICO_MS } from '../types/MarketProvider.types';

// Consultas globais de mercado: cotação e histórico do ativo (com cache), a Selic meta e o dólar PTAX do Banco Central
const useConsultasMercado = (simbolo: string) => {
  // Selic meta: só exibida como sugestão, nunca usada sem o usuário escolher
  const selicQuery = useQuery({
    queryKey: ['bcb', 'selic'],
    queryFn: ({ signal }) => fetchSelic(signal),
    staleTime: VALIDADE_HISTORICO_MS,
    retry: 1,
  });
  // Dólar PTAX de venda: só exibido na faixa, sem entrar em nenhum cálculo
  const dolarQuery = useQuery({
    queryKey: ['bcb', 'dolar'],
    queryFn: ({ signal }) => fetchDolar(signal),
    staleTime: VALIDADE_DOLAR_MS,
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
  const queryClient = useQueryClient();
  const { refetch: recarregarCotacao } = cotacao;
  const { refetch: recarregarHistorico } = historico;
  const historicoJaRecarregado = useRef<Set<string>>(new Set());
  // O botão também atualiza o petróleo WTI, mas só se a linha estiver ligada (o cache do navegador vale até lá)
  const recarregarCotacaoEHistoricoNaPrimeiraVez = useCallback(async () => {
    await Promise.all([recarregarCotacao(), queryClient.invalidateQueries({ queryKey: ['eia'] })]);
    if (historicoJaRecarregado.current.has(simbolo)) return;
    historicoJaRecarregado.current.add(simbolo);
    await recarregarHistorico();
  }, [simbolo, queryClient, recarregarCotacao, recarregarHistorico]);
  return {
    cotacao,
    historico,
    selic: selicQuery.data ?? null,
    dolar: dolarQuery.data ?? null,
    recarregarPelaLupa: recarregarCotacaoEHistoricoNaPrimeiraVez,
  };
};

export { useConsultasMercado };
