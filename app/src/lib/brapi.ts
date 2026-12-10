import type { RespostaCotacao } from './quote';
import { createHttpClient } from './http';

type RespostaHistorico = { results?: { historicalDataPrice?: PriceHistory[] }[] };

// Cotações e histórico da brapi (https://brapi.dev/docs)
type PriceHistory = { date: number; open: number; high: number; low: number; close: number; volume?: number };

// Cliente da brapi, criado pelo cliente HTTP genérico (lib/http). Novas APIs usam o mesmo padrão.
const brapi = createHttpClient({ baseURL: 'https://brapi.dev/api' });

// Cotação do ativo: preço atual, nome, logo e variação do dia (sem o histórico, resposta leve)
const fetchCotacao = (ticker: string, token?: string, signal?: AbortSignal): Promise<RespostaCotacao> =>
  brapi.get<RespostaCotacao>(`/quote/${encodeURIComponent(ticker)}`, { token, signal });

// Série diária com datas: o mesmo endereço, pedindo range e interval
const fetchHistorico = async (ticker: string, range: string, token?: string, signal?: AbortSignal): Promise<PriceHistory[]> => {
  const resposta = await brapi.get<RespostaHistorico>(`/quote/${encodeURIComponent(ticker)}`, {
    params: { range, interval: '1d' },
    token,
    signal,
  });
  const historico = resposta.results?.[0]?.historicalDataPrice ?? [];
  if (historico.length === 0) throw new Error('sem dados para ' + ticker);
  return historico;
};

// Dia com algum preço vazio (null) não pode ir ao gráfico: o lightweight-charts recusa o conjunto inteiro
const temPrecoCompleto = (p: PriceHistory) =>
  [p.open, p.high, p.low, p.close].every((valor) => typeof valor === 'number' && Number.isFinite(valor));

// Ordem crescente, sem datas repetidas e em segundos (UTC), como exige o gráfico
const toCandles = (precos: PriceHistory[]) =>
  precos
    .filter(temPrecoCompleto)
    .map((p) => ({
      time: Math.floor(p.date > 1e12 ? p.date / 1000 : p.date),
      open: p.open,
      high: p.high,
      low: p.low,
      close: p.close,
    }))
    .sort((a, b) => a.time - b.time)
    .filter((d, i, arr) => i === 0 || d.time !== arr[i - 1].time);

// Barras de volume na mesma ordem e com as mesmas datas dos candles; dias sem volume informado são omitidos
const toVolumeBars = (precos: PriceHistory[], corAlta: string, corBaixa: string) =>
  precos
    .filter(temPrecoCompleto)
    .filter((p) => typeof p.volume === 'number')
    .map((p) => ({
      time: Math.floor(p.date > 1e12 ? p.date / 1000 : p.date),
      value: p.volume as number,
      color: p.close >= p.open ? corAlta : corBaixa,
    }))
    .sort((a, b) => a.time - b.time)
    .filter((d, i, arr) => i === 0 || d.time !== arr[i - 1].time);

export { fetchCotacao, fetchHistorico, toCandles, toVolumeBars };
export type { PriceHistory };
