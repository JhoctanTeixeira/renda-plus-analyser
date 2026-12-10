import { createHttpClient } from '../http';

// Selic meta (série 432 do SGS, Banco Central): último valor publicado, em % ao ano
type SelicMeta = { taxa: number; data: string };

type RespostaSgs = { data: string; valor: string }[];

const bcb = createHttpClient({ baseURL: 'https://api.bcb.gov.br' });

// Lê a resposta do SGS: uma lista com a data e o valor, valor em texto com ponto decimal
const interpretarSelic = (resposta: RespostaSgs): SelicMeta | null => {
  const ultimo = resposta[0];
  if (!ultimo) return null;
  const taxa = Number(ultimo.valor);
  return Number.isFinite(taxa) ? { taxa, data: ultimo.data } : null;
};

const fetchSelic = async (signal?: AbortSignal): Promise<SelicMeta | null> => {
  const resposta = await bcb.get<RespostaSgs>('/dados/serie/bcdata.sgs.432/dados/ultimos/1', { params: { formato: 'json' }, signal });
  return interpretarSelic(resposta);
};

export { fetchSelic, interpretarSelic };
export type { SelicMeta };
