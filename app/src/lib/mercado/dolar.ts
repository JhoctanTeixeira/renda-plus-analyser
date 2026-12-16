import { createHttpClient } from '../http';

// Dólar PTAX de venda (série 1 do SGS, Banco Central): cotação em reais do último dia publicado
type DolarPtax = { cotacao: number; data: string };

type RegistroSgs = { data: string; valor: string };

const bcb = createHttpClient({ baseURL: 'https://api.bcb.gov.br' });

// Último valor publicado da série: a cotação de hoje só aparece depois que o Banco Central a publica
const interpretarDolar = (resposta: RegistroSgs[]): DolarPtax | null => {
  const publicados = resposta.map((r) => ({ data: r.data, cotacao: Number(r.valor) })).filter((r) => Number.isFinite(r.cotacao) && r.cotacao > 0);
  const ultimo = publicados.at(-1);
  return ultimo ? { cotacao: ultimo.cotacao, data: ultimo.data } : null;
};

const fetchDolar = async (signal?: AbortSignal): Promise<DolarPtax | null> => {
  const resposta = await bcb.get<RegistroSgs[]>('/dados/serie/bcdata.sgs.1/dados/ultimos/1', {
    params: { formato: 'json' },
    signal,
  });
  return interpretarDolar(resposta);
};

export { fetchDolar, interpretarDolar };
export type { DolarPtax };
