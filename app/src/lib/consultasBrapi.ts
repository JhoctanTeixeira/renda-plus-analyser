import type { QueryClient } from '@tanstack/react-query';
import { fetchHistory, fetchQuote } from './brapi';

// Validade no cache: a cotação muda durante o pregão; o histórico diário muda pouco
const VALIDADE_COTACAO_MS = 60_000;
const VALIDADE_HISTORICO_MS = 5 * 60_000;

// A chave guarda só se há token, nunca o token em si
const buscarCotacao = (cliente: QueryClient, ticker: string, token?: string) =>
  cliente.fetchQuery({
    queryKey: ['brapi', 'cotacao', ticker, Boolean(token)],
    queryFn: () => fetchQuote(ticker, token),
    staleTime: VALIDADE_COTACAO_MS,
    retry: 1,
  });

const buscarHistorico = (cliente: QueryClient, ticker: string, range: string, token?: string) =>
  cliente.fetchQuery({
    queryKey: ['brapi', 'historico', ticker, range, Boolean(token)],
    queryFn: () => fetchHistory(ticker, range, token),
    staleTime: VALIDADE_HISTORICO_MS,
    retry: 1,
  });

export { buscarCotacao, buscarHistorico };
