// Bandas de Bollinger: média móvel simples de N fechamentos ± K desvios padrão (desvio populacional, como a TradingView)
type Candle = { time: number; open: number; high: number; low: number; close: number };
type LinePoint = { time: number; value: number };
type Bands = { superior: LinePoint[]; media: LinePoint[]; inferior: LinePoint[] };

const calculateBollinger = (dados: Candle[], periodo: number, desvios: number): Bands => {
  const superior: LinePoint[] = [];
  const media: LinePoint[] = [];
  const inferior: LinePoint[] = [];
  for (let i = periodo - 1; i < dados.length; i++) {
    const janela = dados.slice(i - periodo + 1, i + 1).map((d) => d.close);
    const m = janela.reduce((soma, v) => soma + v, 0) / periodo;
    const variancia = janela.reduce((soma, v) => soma + (v - m) ** 2, 0) / periodo;
    const desvio = Math.sqrt(variancia);
    const time = dados[i].time;
    media.push({ time, value: m });
    superior.push({ time, value: m + desvios * desvio });
    inferior.push({ time, value: m - desvios * desvio });
  }
  return { superior, media, inferior };
};

export { calculateBollinger };
export type { Candle, LinePoint, Bands };
