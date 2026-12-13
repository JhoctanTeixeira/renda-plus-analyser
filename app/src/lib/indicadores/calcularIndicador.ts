import { calculateBollinger, type Candle, type LinePoint } from '../graficos/bollinger';
import { calculateRsi } from '../graficos/rsi';
import type { IdIndicador } from './catalogo';

// Uma linha calculada: nome exibido (ex.: "Superior") e os pontos no tempo. Histograma é desenhado em barras
export type LinhaIndicador = { nome: string; pontos: LinePoint[]; tipo?: 'linha' | 'histograma' };

// Candle com volume opcional: só a média de volume precisa dele
export type CandleComVolume = Candle & { volume?: number };

type Calculador = (candles: CandleComVolume[], parametros: Record<string, number>) => Promise<LinhaIndicador[]>;

// Lê uma série do indicador da biblioteca: guarda só os pontos em que ele já devolve valor (depois de estável)
const percorrer = <Entrada, Resultado>(
  candles: CandleComVolume[],
  indicador: { add: (entrada: Entrada) => Resultado | null },
  entrada: (candle: CandleComVolume) => Entrada,
): { time: number; resultado: Resultado }[] => {
  const saida: { time: number; resultado: Resultado }[] = [];
  for (const candle of candles) {
    const resultado = indicador.add(entrada(candle));
    if (resultado !== null) saida.push({ time: candle.time, resultado });
  }
  return saida;
};

// A biblioteca só é baixada quando um indicador dela é ligado (import dinâmico)
const bibliotecaDeIndicadores = () => import('trading-signals');

// Um calculador por indicador: adicionar um indicador é adicionar uma entrada aqui e no catálogo
const CALCULADORES: Record<IdIndicador, Calculador> = {
  bollinger: async (candles, parametros) => {
    const bandas = calculateBollinger(candles, parametros.periodo, parametros.desvios);
    return [
      { nome: 'Superior', pontos: bandas.superior },
      { nome: 'Média', pontos: bandas.media },
      { nome: 'Inferior', pontos: bandas.inferior },
    ];
  },
  rsi: async (candles, parametros) => [{ nome: 'RSI', pontos: calculateRsi(candles, parametros.periodo) }],
  macd: async (candles, parametros) => {
    const { MACD, EMA } = await bibliotecaDeIndicadores();
    const saida = percorrer(candles, new MACD(new EMA(parametros.rapida), new EMA(parametros.lenta), new EMA(parametros.sinal)), (c) => c.close);
    return [
      { nome: 'Histograma', tipo: 'histograma', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado.histogram })) },
      { nome: 'MACD', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado.macd })) },
      { nome: 'Sinal', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado.signal })) },
    ];
  },
  estocastico: async (candles, parametros) => {
    const { StochasticOscillator } = await bibliotecaDeIndicadores();
    const indicador = new StochasticOscillator({
      kPeriod: parametros.periodoK,
      kSlowingPeriod: parametros.suavizacaoK,
      dPeriod: parametros.periodoD,
    });
    const saida = percorrer(candles, indicador, (c) => ({ high: c.high, low: c.low, close: c.close }));
    return [
      { nome: '%K', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado.stochK })) },
      { nome: '%D', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado.stochD })) },
    ];
  },
  atr: async (candles, parametros) => {
    const { ATR } = await bibliotecaDeIndicadores();
    const saida = percorrer(candles, new ATR(parametros.periodo), (c) => ({ high: c.high, low: c.low, close: c.close }));
    return [{ nome: 'ATR', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado })) }];
  },
  mediaVolume: async (candles, parametros) => {
    const { SMA } = await bibliotecaDeIndicadores();
    const comVolume = candles.filter((c) => c.volume !== undefined);
    const saida = percorrer(comVolume, new SMA(parametros.periodo), (c) => c.volume ?? 0);
    return [{ nome: 'Média de volume', pontos: saida.map(({ time, resultado }) => ({ time, value: resultado })) }];
  },
};

export const calcularIndicador = (id: IdIndicador, candles: CandleComVolume[], parametros: Record<string, number>): Promise<LinhaIndicador[]> =>
  CALCULADORES[id](candles, parametros);
