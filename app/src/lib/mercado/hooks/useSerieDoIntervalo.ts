import { useQuery } from '@tanstack/react-query';
import { fetchSerie } from '../brapi';
import { intervaloDe } from '../intervalos';
import { estaNoPregao } from '../pregao';
import { retryDelay, shouldRetry } from '../../http';

const UM_MINUTO_MS = 60_000;
const VINTE_QUATRO_HORAS_MS = 24 * 60 * UM_MINUTO_MS;

// Candles do intervalo escolhido, fora do diário (que vem do histórico global). Intradiário é atualizado a cada minuto no pregão.
// Só consulta quando 'habilitado' (a cotação terminou, como no histórico, para não juntar requisições na brapi).
const useSerieDoIntervalo = (simbolo: string, valorIntervalo: string, habilitado: boolean) => {
  const intervalo = intervaloDe(valorIntervalo);
  return useQuery({
    queryKey: ['brapi', 'serie', simbolo, intervalo.intervalo, intervalo.range],
    queryFn: ({ signal }) => fetchSerie(simbolo, intervalo.range, intervalo.intervalo, signal),
    enabled: habilitado && intervalo.intervalo !== '1d' && simbolo !== '',
    staleTime: intervalo.intradiario ? UM_MINUTO_MS : VINTE_QUATRO_HORAS_MS,
    refetchInterval: intervalo.intradiario ? () => (estaNoPregao(Date.now()) ? UM_MINUTO_MS : false) : false,
    retry: shouldRetry,
    retryDelay,
  });
};

export { useSerieDoIntervalo };
