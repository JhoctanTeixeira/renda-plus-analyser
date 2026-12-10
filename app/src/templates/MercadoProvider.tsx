import { useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCotacao, fetchHistorico } from '../lib/brapi';
import { toQuote } from '../lib/quote';
import { ContextoMercado, type ValorMercado } from '../lib/mercadoContexto';
import { usePersistido } from '../lib/usePersistido';
import { retryDelay, shouldRetry } from '../lib/http';

const TICKER_INICIAL = 'PETR4';
const TAXA_BASE_INICIAL = '13,75';
const CHAVE_TAXA_BASE = 'taxa-base-juros-v1';
// Validade no cache: a cotação muda durante o pregão (a brapi já a atrasa em 15 a 30 minutos);
// o histórico diário quase não muda, então fica guardado por um dia
const VALIDADE_COTACAO_MS = 60_000;
const VALIDADE_HISTORICO_MS = 24 * 60 * 60_000;

type Pedido = { ticker: string; token: string };

const erroDaConsulta = (erro: unknown): string | null =>
  erro instanceof Error ? erro.message : erro ? String(erro) : null;

// Cotação e histórico do ticker consultado, globais para toda a aplicação: duas consultas, com validades diferentes
const MercadoProvider = ({ children }: { children: ReactNode }) => {
  const [ticker, setTicker] = useState(TICKER_INICIAL);
  const [token, setToken] = useState('');
  const [pedido, setPedido] = useState<Pedido>({ ticker: TICKER_INICIAL, token: '' });
  const [taxaBase, setTaxaBase] = usePersistido<string>(CHAVE_TAXA_BASE, TAXA_BASE_INICIAL);

  // A chave do cache guarda só se há token, nunca o token em si
  const tokenDoPedido = pedido.token || undefined;
  const temToken = Boolean(tokenDoPedido);
  const cotacao = useQuery({
    queryKey: ['brapi', 'cotacao', pedido.ticker, temToken],
    queryFn: async ({ signal }) => toQuote(await fetchCotacao(pedido.ticker, tokenDoPedido, signal)),
    staleTime: VALIDADE_COTACAO_MS,
    retry: shouldRetry,
    retryDelay,
  });
  const historico = useQuery({
    queryKey: ['brapi', 'historico', pedido.ticker, '5y', temToken],
    queryFn: ({ signal }) => fetchHistorico(pedido.ticker, '5y', tokenDoPedido, signal),
    staleTime: VALIDADE_HISTORICO_MS,
    retry: shouldRetry,
    retryDelay,
  });

  const valor: ValorMercado = useMemo(
    () => ({
      ticker,
      setTicker,
      token,
      setToken,
      buscar: () => {
        const simbolo = ticker.trim().toUpperCase();
        if (simbolo) setPedido({ ticker: simbolo, token: token.trim() });
      },
      simbolo: pedido.ticker,
      historico: {
        dados: historico.data ?? null,
        carregando: cotacao.isFetching || historico.isFetching,
        erro: erroDaConsulta(historico.error ?? cotacao.error),
      },
      cotacao: cotacao.data ?? null,
      taxaBase,
      setTaxaBase,
    }),
    [ticker, token, pedido.ticker, cotacao.data, cotacao.isFetching, cotacao.error, historico.data, historico.isFetching, historico.error, taxaBase, setTaxaBase],
  );

  return <ContextoMercado.Provider value={valor}>{children}</ContextoMercado.Provider>;
};

export { MercadoProvider };
