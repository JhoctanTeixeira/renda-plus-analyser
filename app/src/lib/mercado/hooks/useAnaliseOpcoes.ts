import { useQueries } from '@tanstack/react-query';
import { retryDelay, shouldRetry } from '../../http';
import { fetchAnaliseOpcoes, podeConsultarOpcoesSemToken, type AnaliseDaSerie } from '../opcoesAnalytics';

// Dados de fim de dia: cache de 24 horas
const VINTE_QUATRO_HORAS_MS = 24 * 60 * 60 * 1000;

type SituacaoAnalises = { analises: AnaliseDaSerie[]; carregando: boolean };

// Junta as análises de todos os vencimentos e diz se alguma ainda está carregando pela primeira vez
const combinarAnalises = (resultados: { data?: AnaliseDaSerie[]; isLoading: boolean }[]): SituacaoAnalises => ({
  analises: resultados.flatMap((r) => r.data ?? []),
  carregando: resultados.some((r) => r.isLoading),
});

// Análises de opções da brapi por vencimento. Só consulta quando habilitado (a cotação já chegou)
// e só para o subjacente que o acesso sem token aceita.
const useAnaliseOpcoes = (subjacente: string, vencimentosIso: string[], habilitado: boolean): SituacaoAnalises =>
  useQueries({
    queries: vencimentosIso.map((vencimento) => ({
      queryKey: ['brapi', 'analytics', subjacente, vencimento],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchAnaliseOpcoes(subjacente, vencimento, signal),
      enabled: habilitado && podeConsultarOpcoesSemToken(subjacente),
      staleTime: VINTE_QUATRO_HORAS_MS,
      retry: shouldRetry,
      retryDelay,
    })),
    combine: combinarAnalises,
  });

export { useAnaliseOpcoes };
