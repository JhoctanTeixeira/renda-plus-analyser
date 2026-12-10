import { useQuery } from '@tanstack/react-query';
import { fetchCotacao, fetchHistorico } from '../../../lib/mercado/brapi';
import { fetchSelic } from '../../../lib/mercado/selic';
import { toQuote } from '../../../lib/mercado/quote';
import { retryDelay, shouldRetry } from '../../../lib/http';
import { VALIDADE_COTACAO_MS, VALIDADE_HISTORICO_MS } from '../types/MercadoProvider.types';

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
  return { cotacao, historico, selic: selicQuery.data ?? null };
};

export { useConsultasMercado };
