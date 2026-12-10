import { useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchHistory, fetchQuote } from '../lib/brapi';
import { toQuote } from '../lib/quote';
import { ContextoMercado, type ValorMercado } from '../lib/mercadoContexto';
import { usePersistido } from '../lib/usePersistido';

const TICKER_INICIAL = 'PETR4';
const TAXA_BASE_INICIAL = '13,75';
const CHAVE_TAXA_BASE = 'taxa-base-juros-v1';
// Validade no cache: a cotação muda durante o pregão; o histórico diário muda pouco
const VALIDADE_COTACAO_MS = 60_000;
const VALIDADE_HISTORICO_MS = 5 * 60_000;

type Pedido = { ticker: string; token: string };

// Cotação e histórico do ticker consultado, globais para toda a aplicação (o Query compartilha o cache)
const MercadoProvider = ({ children }: { children: ReactNode }) => {
  const [ticker, setTicker] = useState(TICKER_INICIAL);
  const [token, setToken] = useState('');
  const [pedido, setPedido] = useState<Pedido>({ ticker: TICKER_INICIAL, token: '' });
  const [taxaBase, setTaxaBase] = usePersistido<string>(CHAVE_TAXA_BASE, TAXA_BASE_INICIAL);

  // A chave do cache guarda só se há token, nunca o token em si
  const temToken = Boolean(pedido.token);
  const historico = useQuery({
    queryKey: ['brapi', 'historico', pedido.ticker, '5y', temToken],
    queryFn: () => fetchHistory(pedido.ticker, '5y', pedido.token || undefined),
    staleTime: VALIDADE_HISTORICO_MS,
    retry: 1,
  });
  const cotacao = useQuery({
    queryKey: ['brapi', 'cotacao', pedido.ticker, temToken],
    queryFn: () => fetchQuote(pedido.ticker, pedido.token || undefined).then(toQuote),
    // Espera o histórico terminar: as duas chamadas juntas são recusadas pela brapi (429)
    enabled: !historico.isPending,
    staleTime: VALIDADE_COTACAO_MS,
    retry: 1,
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
        carregando: historico.isFetching,
        erro: historico.error instanceof Error ? historico.error.message : historico.error ? String(historico.error) : null,
      },
      cotacao: cotacao.data ?? null,
      taxaBase,
      setTaxaBase,
    }),
    [ticker, token, pedido.ticker, historico.data, historico.isFetching, historico.error, cotacao.data, taxaBase, setTaxaBase],
  );

  return <ContextoMercado.Provider value={valor}>{children}</ContextoMercado.Provider>;
};

export { MercadoProvider };
