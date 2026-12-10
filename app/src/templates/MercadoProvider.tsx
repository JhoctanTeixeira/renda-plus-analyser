import { useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchMercado } from '../lib/brapi';
import { toQuote } from '../lib/quote';
import { ContextoMercado, type ValorMercado } from '../lib/mercadoContexto';
import { usePersistido } from '../lib/usePersistido';

const TICKER_INICIAL = 'PETR4';
const TAXA_BASE_INICIAL = '13,75';
const CHAVE_TAXA_BASE = 'taxa-base-juros-v1';
// Validade no cache: a brapi já atrasa a cotação em 15 a 30 minutos, então uma consulta por minuto basta
const VALIDADE_MS = 60_000;

type Pedido = { ticker: string; token: string };

// Cotação e histórico do ticker consultado, numa única requisição, globais para toda a aplicação
const MercadoProvider = ({ children }: { children: ReactNode }) => {
  const [ticker, setTicker] = useState(TICKER_INICIAL);
  const [token, setToken] = useState('');
  const [pedido, setPedido] = useState<Pedido>({ ticker: TICKER_INICIAL, token: '' });
  const [taxaBase, setTaxaBase] = usePersistido<string>(CHAVE_TAXA_BASE, TAXA_BASE_INICIAL);

  // A chave do cache guarda só se há token, nunca o token em si
  const temToken = Boolean(pedido.token);
  const mercado = useQuery({
    queryKey: ['brapi', 'mercado', pedido.ticker, '5y', temToken],
    queryFn: async () => {
      const { resposta, historico } = await fetchMercado(pedido.ticker, '5y', pedido.token || undefined);
      return { cotacao: toQuote(resposta), historico };
    },
    staleTime: VALIDADE_MS,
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
        dados: mercado.data?.historico ?? null,
        carregando: mercado.isFetching,
        erro: mercado.error instanceof Error ? mercado.error.message : mercado.error ? String(mercado.error) : null,
      },
      cotacao: mercado.data?.cotacao ?? null,
      taxaBase,
      setTaxaBase,
    }),
    [ticker, token, pedido.ticker, mercado.data, mercado.isFetching, mercado.error, taxaBase, setTaxaBase],
  );

  return <ContextoMercado.Provider value={valor}>{children}</ContextoMercado.Provider>;
};

export { MercadoProvider };
