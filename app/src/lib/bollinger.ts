// Bandas de Bollinger: média móvel simples de N fechamentos ± K desvios padrão (desvio populacional, como a TradingView)
type Candle = { time: number; open: number; high: number; low: number; close: number };
type PontoLinha = { time: number; value: number };
type Bandas = { superior: PontoLinha[]; media: PontoLinha[]; inferior: PontoLinha[] };

const calcularBollinger = (dados: Candle[], periodo: number, desvios: number): Bandas => {
  const superior: PontoLinha[] = [];
  const media: PontoLinha[] = [];
  const inferior: PontoLinha[] = [];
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

export { calcularBollinger };
export type { Candle, PontoLinha, Bandas };
