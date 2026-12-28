import { useQuery } from '@tanstack/react-query';
import { retryDelay, shouldRetry } from '../../http';
import { fetchCadeiaCompleta, fetchPosicoesOpcoes, type PosicaoDaSerie, type SerieCadeia } from '../opcoesCadeia';
import { fetchAnaliseOpcoes, podeConsultarOpcoesSemToken, type AnaliseDaSerie } from '../opcoesAnalytics';

// Dados de fim de dia: cache de 24 horas
const VINTE_QUATRO_HORAS_MS = 24 * 60 * 60 * 1000;

// Cadeia e análises de um vencimento (AAAA-MM-DD), só depois que a cotação chegou e só para o subjacente gratuito
const useDadosDaGrade = (
  subjacente: string,
  vencimentoIso: string | null,
  habilitado: boolean,
): { cadeia: SerieCadeia[]; analises: AnaliseDaSerie[]; posicoes: PosicaoDaSerie[]; carregando: boolean } => {
  const ativo = habilitado && vencimentoIso !== null && podeConsultarOpcoesSemToken(subjacente);
  const cadeia = useQuery({
    queryKey: ['brapi', 'cadeia', subjacente, vencimentoIso],
    queryFn: ({ signal }) => fetchCadeiaCompleta(subjacente, vencimentoIso ?? '', signal),
    enabled: ativo,
    staleTime: VINTE_QUATRO_HORAS_MS,
    retry: shouldRetry,
    retryDelay,
  });
  // Mesma chave das análises da cesta: uma consulta só para os dois
  const analises = useQuery({
    queryKey: ['brapi', 'analytics', subjacente, vencimentoIso],
    queryFn: ({ signal }) => fetchAnaliseOpcoes(subjacente, vencimentoIso ?? '', signal),
    enabled: ativo,
    staleTime: VINTE_QUATRO_HORAS_MS,
    retry: shouldRetry,
    retryDelay,
  });
  // Posições em aberto (coberta, descoberta, travada) por série
  const posicoes = useQuery({
    queryKey: ['brapi', 'positions', subjacente, vencimentoIso],
    queryFn: ({ signal }) => fetchPosicoesOpcoes(subjacente, vencimentoIso ?? '', signal),
    enabled: ativo,
    staleTime: VINTE_QUATRO_HORAS_MS,
    retry: shouldRetry,
    retryDelay,
  });
  return {
    cadeia: cadeia.data ?? [],
    analises: analises.data ?? [],
    posicoes: posicoes.data ?? [],
    carregando: cadeia.isLoading || analises.isLoading || posicoes.isLoading,
  };
};

export { useDadosDaGrade };
