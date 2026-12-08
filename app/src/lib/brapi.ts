// Cotações históricas da brapi (https://brapi.dev/docs)
type PrecoHistorico = { date: number; open: number; high: number; low: number; close: number };

type RespostaHistorico = {
  results?: { data?: { historicalDataPrice?: PrecoHistorico[] } }[];
};

const buscarHistorico = async (ticker: string, range: string, token?: string): Promise<PrecoHistorico[]> => {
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

// Ordem crescente, sem datas repetidas e em segundos (UTC), como exige o gráfico
const paraCandles = (precos: PrecoHistorico[]) =>
  precos
    .map((p) => ({
      time: Math.floor(p.date > 1e12 ? p.date / 1000 : p.date),
      open: p.open,
      high: p.high,
      low: p.low,
      close: p.close,
    }))
    .sort((a, b) => a.time - b.time)
    .filter((d, i, arr) => i === 0 || d.time !== arr[i - 1].time);

export { buscarHistorico, paraCandles };
export type { PrecoHistorico };
