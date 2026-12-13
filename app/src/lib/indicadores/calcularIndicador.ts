import { calculateBollinger, type Candle, type LinePoint } from '../graficos/bollinger';
import { calculateRsi } from '../graficos/rsi';
import { CATALOGO_INDICADORES, type Entrada, type ParametrosIndicador } from './catalogo';

// Uma linha calculada: nome exibido e os pontos no tempo. Histograma é desenhado em barras
export type LinhaIndicador = { nome: string; pontos: LinePoint[]; tipo?: 'linha' | 'histograma' };

// Candle com volume opcional: alguns indicadores precisam dele
export type CandleComVolume = Candle & { volume?: number };

// Monta a entrada do indicador a partir do candle. Devolve undefined quando falta um dado (ex.: volume)
const entradaDo = (entrada: Entrada, c: CandleComVolume): unknown => {
  switch (entrada) {
    case 'preco':
      return c.close;
    case 'volume':
      return c.volume;
    case 'hl':
      return { high: c.high, low: c.low };
    case 'hlc':
      return { high: c.high, low: c.low, close: c.close };
    case 'hlcv':
      return c.volume === undefined ? undefined : { high: c.high, low: c.low, close: c.close, volume: c.volume };
    case 'ohlc':
      return { open: c.open, high: c.high, low: c.low, close: c.close };
    case 'ohlcv':
      return c.volume === undefined ? undefined : { open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume };
  }
};

const definicaoDe = (id: string) => CATALOGO_INDICADORES.find((definicao) => definicao.id === id);

// Bollinger e RSI são calculados pelo próprio projeto (ver lib/graficos)
const calcularProprio = (id: string, candles: CandleComVolume[], parametros: ParametrosIndicador): LinhaIndicador[] => {
  if (id === 'bollinger') {
    const bandas = calculateBollinger(candles, parametros.periodo, parametros.desvios);
    return [
      { nome: 'Superior', pontos: bandas.superior },
      { nome: 'Média', pontos: bandas.media },
      { nome: 'Inferior', pontos: bandas.inferior },
    ];
  }
  return [{ nome: 'RSI', pontos: calculateRsi(candles, parametros.periodo) }];
};

// Roda um indicador da biblioteca sobre os candles. Cada saída vira uma linha, com os pontos em que o valor já é válido
export const calcularIndicador = async (id: string, candles: CandleComVolume[], parametros: ParametrosIndicador): Promise<LinhaIndicador[]> => {
  const definicao = definicaoDe(id);
  if (!definicao) return [];
  if (!definicao.construir) return calcularProprio(id, candles, parametros);

  // A biblioteca só é baixada quando um indicador dela é ligado (import dinâmico)
  const biblioteca = await import('trading-signals');
  const indicador = definicao.construir(biblioteca, parametros);
  const linhas: LinhaIndicador[] = definicao.saidas.map((saida) => ({ nome: saida.nome, tipo: saida.tipo, pontos: [] }));

  for (const candle of candles) {
    const entrada = entradaDo(definicao.entrada, candle);
    if (entrada === undefined) continue;
    const resultado = indicador.add(entrada as never) as unknown;
    if (resultado === null || resultado === undefined) continue;
    definicao.saidas.forEach((saida, i) => {
      const valor = saida.chave === undefined ? resultado : (resultado as Record<string, unknown>)[saida.chave];
      if (typeof valor === 'number' && Number.isFinite(valor)) linhas[i].pontos.push({ time: candle.time, value: valor });
    });
  }
  return linhas;
};
