import { useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCotacao, fetchHistorico } from '../lib/brapi';
import { fetchSelic } from '../lib/selic';
import { toQuote } from '../lib/quote';
import { ContextoMercado, type ValorMercado } from '../lib/mercadoContexto';
import { usePersistido } from '../lib/usePersistido';
import { retryDelay, shouldRetry } from '../lib/http';
import { CHAVE_OPCOES_IMPORTADAS, type OpcaoImportada } from '../lib/planilhaOpcoes';

const TICKER_INICIAL = 'PETR4';
const TAXA_BASE_INICIAL = '13,75';
const CHAVE_TAXA_BASE = 'taxa-base-juros-v1';
// Validade no cache: a cotação muda durante o pregão (a brapi já a atrasa em 15 a 30 minutos);
// o histórico diário quase não muda, então fica guardado por um dia
const VALIDADE_COTACAO_MS = 60_000;
const VALIDADE_HISTORICO_MS = 24 * 60 * 60_000;

const erroDaConsulta = (erro: unknown): string | null =>
  erro instanceof Error ? erro.message : erro ? String(erro) : null;

// Cotação e histórico do ticker consultado, globais para toda a aplicação: duas consultas, com validades diferentes
const MercadoProvider = ({ children }: { children: ReactNode }) => {
  const [ticker, setTicker] = useState(TICKER_INICIAL);
  const [simbolo, setSimbolo] = useState(TICKER_INICIAL);
  const [taxaBase, setTaxaBase] = usePersistido<string>(CHAVE_TAXA_BASE, TAXA_BASE_INICIAL);
  // A planilha importada fica só nesta sessão do navegador: some ao fechar a aba
  const [opcoes, setOpcoes] = usePersistido<OpcaoImportada[]>(CHAVE_OPCOES_IMPORTADAS, [], sessionStorage);

  // Selic meta do Banco Central: só exibida como sugestão, nunca usada sem o usuário escolher
  const selicQuery = useQuery({
    queryKey: ['bcb', 'selic'],
    queryFn: ({ signal }) => fetchSelic(signal),
    staleTime: VALIDADE_HISTORICO_MS,
    retry: 1,
  });
  const selic = selicQuery.data ?? null;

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

  const valor: ValorMercado = useMemo(
    () => ({
      ticker,
      setTicker,
      buscar: () => {
        const novo = ticker.trim().toUpperCase();
        if (novo) setSimbolo(novo);
      },
      simbolo,
      historico: {
        dados: historico.data ?? null,
        carregando: cotacao.isFetching || historico.isFetching,
        erro: erroDaConsulta(historico.error ?? cotacao.error),
      },
      cotacao: cotacao.data ?? null,
      taxaBase,
      setTaxaBase,
      selic,
      opcoes,
      setOpcoes,
    }),
    [selic, ticker, simbolo, cotacao.data, cotacao.isFetching, cotacao.error, historico.data, historico.isFetching, historico.error, taxaBase, setTaxaBase, opcoes, setOpcoes],
  );

  return <ContextoMercado.Provider value={valor}>{children}</ContextoMercado.Provider>;
};

export { MercadoProvider };
