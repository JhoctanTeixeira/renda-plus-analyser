import type { RespostaCotacao } from './quote';
import { createHttpClient } from '../http';

type RespostaHistorico = { results?: { historicalDataPrice?: PriceHistory[] }[] };

// Cotações e histórico da brapi (https://brapi.dev/docs)
type PriceHistory = { date: number; open: number; high: number; low: number; close: number; volume?: number };

// Cliente da brapi, criado pelo cliente HTTP genérico (lib/http). Novas APIs usam o mesmo padrão.
export const brapi = createHttpClient({ baseURL: 'https://brapi.dev/api' });

// Cotação do ativo: preço atual, nome, logo e variação do dia (sem o histórico, resposta leve)
const fetchCotacao = (ticker: string, signal?: AbortSignal): Promise<RespostaCotacao> =>
  brapi.get<RespostaCotacao>(`/quote/${encodeURIComponent(ticker)}`, { signal });

// Série de candles com o intervalo e o período pedidos (mesmo endereço, parâmetros range e interval)
const fetchSerie = async (ticker: string, range: string, interval: string, signal?: AbortSignal): Promise<PriceHistory[]> => {
  const resposta = await brapi.get<RespostaHistorico>(`/quote/${encodeURIComponent(ticker)}`, {
    params: { range, interval },
    signal,
  });
  const historico = resposta.results?.[0]?.historicalDataPrice ?? [];
  if (historico.length === 0) throw new Error('sem dados para ' + ticker);
  return historico;
};

// Série diária com datas
const fetchHistorico = (ticker: string, range: string, signal?: AbortSignal): Promise<PriceHistory[]> => fetchSerie(ticker, range, '1d', signal);

// Dia com algum preço vazio (null) não pode ir ao gráfico: o lightweight-charts recusa o conjunto inteiro
const temPrecoCompleto = (p: PriceHistory) => [p.open, p.high, p.low, p.close].every((valor) => typeof valor === 'number' && Number.isFinite(valor));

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
      volume: p.volume,
    }))
    .sort((a, b) => a.time - b.time)
    .filter((d, i, arr) => i === 0 || d.time !== arr[i - 1].time);

// Barras de volume na mesma ordem e com as mesmas datas dos candles; dias sem volume informado são omitidos
// Barras do volume. Cor de alta: fechou acima da abertura, ou acima do fechamento anterior quando pelaBarraAnterior
const toVolumeBars = (precos: PriceHistory[], corAlta: string, corBaixa: string, pelaBarraAnterior = false) => {
  const ordenadas = precos
    .filter(temPrecoCompleto)
    .filter((p) => typeof p.volume === 'number')
    .map((p) => ({
      time: Math.floor(p.date > 1e12 ? p.date / 1000 : p.date),
      volume: p.volume as number,
      abertura: p.open,
      fechamento: p.close,
    }))
    .sort((a, b) => a.time - b.time)
    .filter((d, i, arr) => i === 0 || d.time !== arr[i - 1].time);
  return ordenadas.map((d, i) => {
    const alta = pelaBarraAnterior && i > 0 ? d.fechamento >= ordenadas[i - 1].fechamento : d.fechamento >= d.abertura;
    return { time: d.time, value: d.volume, color: alta ? corAlta : corBaixa };
  });
};

export { fetchCotacao, fetchHistorico, fetchSerie, toCandles, toVolumeBars };
export type { PriceHistory };
