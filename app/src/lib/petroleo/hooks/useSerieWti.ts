import { useQuery } from '@tanstack/react-query';
import { usePersistido } from '../../persistencia/hooks/usePersistido';
import { buscarSerieWti } from '../eia';
import { retryDelay, shouldRetry } from '../../http';
import { CHAVE_CACHE_WTI, type CacheWti } from './types/useSerieWti.types';

// Série do WTI da EIA: guardada no navegador e consultada de novo só quando o botão de recarregar é usado
const useSerieWti = (ativa: boolean) => {
  const [cache, setCache] = usePersistido<CacheWti | null>(CHAVE_CACHE_WTI, null);
  return useQuery({
    queryKey: ['eia', 'wti'],
    queryFn: async ({ signal }) => {
      const dados = await buscarSerieWti(import.meta.env.VITE_EIA_API_KEY ?? '', signal);
      setCache({ dados, atualizadoEm: Date.now() });
      return dados;
    },
    enabled: ativa,
    staleTime: Infinity,
    initialData: cache?.dados,
    initialDataUpdatedAt: cache?.atualizadoEm,
    retry: shouldRetry,
    retryDelay,
  });
};

export { useSerieWti };
