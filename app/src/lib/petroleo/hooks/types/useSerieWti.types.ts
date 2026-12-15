import type { PontoWti } from '../../wti';

// Chave do navegador com a última série da EIA, para não consultar a cada visita
export const CHAVE_CACHE_WTI = 'renda-plus-petroleo-wti-v2';

// Série guardada no navegador e o momento em que foi consultada
export type CacheWti = { dados: PontoWti[]; atualizadoEm: number };
