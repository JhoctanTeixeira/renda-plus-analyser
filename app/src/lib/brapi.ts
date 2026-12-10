import type { RespostaCotacao } from './quote';

type RespostaHistorico = { results?: { historicalDataPrice?: PriceHistory[] }[] };

// Cotações e histórico da brapi (https://brapi.dev/docs)
type PriceHistory = { date: number; open: number; high: number; low: number; close: number; volume?: number };

// Uma única função faz todas as chamadas à brapi: mesmo endereço, header de autorização e tratamento de erro.
// O token, se houver, vai no header; nunca na URL.
const pedirBrapi = async (ticker: string, token?: string, parametros?: Record<string, string>): Promise<unknown> => {
  const url = new URL(`https://brapi.dev/api/quote/${encodeURIComponent(ticker)}`);
  Object.entries(parametros ?? {}).forEach(([chave, valor]) => url.searchParams.set(chave, valor));
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
};

// Cotação do ativo: preço atual, nome, logo e variação do dia (sem o histórico, resposta leve)
const fetchCotacao = async (ticker: string, token?: string): Promise<RespostaCotacao> =>
  (await pedirBrapi(ticker, token)) as RespostaCotacao;

// Série diária com datas: o mesmo endereço, pedindo range e interval
const fetchHistorico = async (ticker: string, range: string, token?: string): Promise<PriceHistory[]> => {
  const resposta = (await pedirBrapi(ticker, token, { range, interval: '1d' })) as RespostaHistorico;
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
