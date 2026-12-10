import type { RespostaCotacao } from './quote';

// Cotações e histórico da brapi (https://brapi.dev/docs)
type PriceHistory = { date: number; open: number; high: number; low: number; close: number; volume?: number };

// Cotação atual de um ativo (nome, logo, preço e variação). O token, se houver, vai no header de autorização.
const fetchQuote = async (ticker: string, token?: string): Promise<RespostaCotacao> => {
  const url = new URL('https://brapi.dev/api/v2/stocks/quote');
  url.searchParams.set('symbols', ticker);
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return (await res.json()) as RespostaCotacao;
};

type RespostaHistorico = {
  results?: { data?: { historicalDataPrice?: PriceHistory[] } }[];
};

const fetchHistory = async (ticker: string, range: string, token?: string): Promise<PriceHistory[]> => {
  const url = new URL('https://brapi.dev/api/v2/stocks/historical');
  url.searchParams.set('symbols', ticker);
  url.searchParams.set('range', range);
  url.searchParams.set('interval', '1d');
  if (token) url.searchParams.set('token', token);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const json = (await res.json()) as RespostaHistorico;
  const precos = json.results?.[0]?.data?.historicalDataPrice;
  if (!precos || precos.length === 0) throw new Error('sem dados para ' + ticker);
  return precos;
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

export { fetchHistory, fetchQuote, toCandles, toVolumeBars };
export type { PriceHistory };
