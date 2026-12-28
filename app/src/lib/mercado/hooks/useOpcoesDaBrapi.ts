import { useQuery, useQueries } from '@tanstack/react-query';
import { retryDelay, shouldRetry } from '../../http';
import { fetchSeriesOpcoes, fetchVencimentosOpcoes, type SerieDaBrapi } from '../opcoesCadeia';
import { podeConsultarOpcoesSemToken } from '../opcoesAnalytics';
import { chaveDaSerie, paraDataIso } from '../../simulador/volatilidadeBrapi';

// Dados de fim de dia: mudam uma vez por pregão, então ficam em cache por 24 horas
const VINTE_QUATRO_HORAS_MS = 24 * 60 * 60 * 1000;

// Vencimentos (AAAA-MM-DD) do subjacente; undefined enquanto carrega
const useVencimentosDaBrapi = (subjacente: string, habilitado: boolean): string[] | undefined =>
  useQuery({
    queryKey: ['brapi', 'expirations', subjacente],
    queryFn: ({ signal }) => fetchVencimentosOpcoes(subjacente, signal),
    enabled: habilitado && podeConsultarOpcoesSemToken(subjacente),
    staleTime: VINTE_QUATRO_HORAS_MS,
    retry: shouldRetry,
    retryDelay,
  }).data;

// Séries (strike e ticker) de cada tipo e vencimento usados na cesta, numa só leitura: chave "tipo|aaaa-mm-dd" -> séries
type SerieDaCesta = { tipo: 'put' | 'call'; venc: string };
const useSeriesDaBrapiPorSerie = (subjacente: string, series: SerieDaCesta[], habilitado: boolean): Record<string, SerieDaBrapi[]> =>
  useQueries({
    queries: series.map((serie) => {
      const vencimentoIso = paraDataIso(serie.venc);
      return {
        queryKey: ['brapi', 'chain', subjacente, vencimentoIso, serie.tipo],
        queryFn: ({ signal }: { signal: AbortSignal }) => fetchSeriesOpcoes(subjacente, vencimentoIso, serie.tipo, signal),
        enabled: habilitado && podeConsultarOpcoesSemToken(subjacente),
        staleTime: VINTE_QUATRO_HORAS_MS,
        retry: shouldRetry,
        retryDelay,
        select: (lista: SerieDaBrapi[]) => ({ chave: chaveDaSerie(serie.tipo, serie.venc), lista }),
      };
    }),
    combine: (resultados) => Object.fromEntries(resultados.filter((r) => r.data).map((r) => [r.data!.chave, r.data!.lista])),
  });

export { useVencimentosDaBrapi, useSeriesDaBrapiPorSerie };
