import { describe, expect, it } from 'vitest';
import { calcularIndicador } from './calcularIndicador';
import type { CandleComVolume } from './calcularIndicador';

const candlesCrescentes = (valores: number[]): CandleComVolume[] =>
  valores.map((close, i) => ({ time: i + 1, open: close, high: close, low: close, close }));

// Candles com faixa fixa de 2 em torno do fechamento, que sobe 1 por barra: amplitude real constante
const candlesComFaixa = (total: number): CandleComVolume[] =>
  Array.from({ length: total }, (_, i) => ({ time: i + 1, open: 100 + i, high: 101 + i, low: 99 + i, close: 100 + i, volume: 1000 }));

describe('calcularIndicador', () => {
  it('Bollinger devolve superior, média e inferior com o mesmo tamanho', async () => {
    const candles = candlesCrescentes([1, 2, 3, 4, 5, 6]);
    const linhas = await calcularIndicador('bollinger', candles, { periodo: 3, desvios: 2 });
    expect(linhas.map((l) => l.nome)).toEqual(['Superior', 'Média', 'Inferior']);
    expect(linhas.every((l) => l.pontos.length === 4)).toBe(true);
    expect(linhas[1].pontos.map((p) => p.value)).toEqual([2, 3, 4, 5]);
  });

  it('RSI devolve uma linha só, e 100 quando os preços só sobem', async () => {
    const candles = candlesCrescentes([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    const linhas = await calcularIndicador('rsi', candles, { periodo: 14 });
    expect(linhas).toHaveLength(1);
    expect(linhas[0].pontos.at(-1)?.value).toBe(100);
  });

  it('MACD de preço constante é zero nas três linhas (histograma em barras)', async () => {
    const candles = candlesCrescentes(Array.from({ length: 40 }, () => 10));
    const linhas = await calcularIndicador('macd', candles, { rapida: 12, lenta: 26, sinal: 9 });
    expect(linhas.map((l) => l.nome)).toEqual(['Histograma', 'MACD', 'Sinal']);
    expect(linhas[0].tipo).toBe('histograma');
    for (const linha of linhas) expect(linha.pontos.at(-1)?.value).toBeCloseTo(0, 10);
  });

  it('Estocástico de preço no meio da faixa dá 50 em %K e %D', async () => {
    // Preço parado no meio de uma faixa de 99 a 101: fechamento a meio caminho do intervalo
    const planos = Array.from({ length: 30 }, (_, i) => ({ time: i + 1, open: 100, high: 101, low: 99, close: 100 }));
    const linhas = await calcularIndicador('estocastico', planos, { periodoK: 14, suavizacaoK: 3, periodoD: 3 });
    expect(linhas.map((l) => l.nome)).toEqual(['%K', '%D']);
    expect(linhas[0].pontos.at(-1)?.value).toBeCloseTo(50, 6);
    expect(linhas[1].pontos.at(-1)?.value).toBeCloseTo(50, 6);
  });

  it('ATR com amplitude fixa de 2 dá 2', async () => {
    const linhas = await calcularIndicador('atr', candlesComFaixa(30), { periodo: 14 });
    expect(linhas[0].pontos.at(-1)?.value).toBeCloseTo(2, 6);
  });

  it('média de volume com volume fixo dá o próprio volume e ignora candles sem volume', async () => {
    const candles = candlesComFaixa(30).map((c, i) => (i < 5 ? { ...c, volume: undefined } : c));
    const linhas = await calcularIndicador('mediaVolume', candles, { periodo: 20 });
    expect(linhas[0].pontos.at(-1)?.value).toBe(1000);
    expect(linhas[0].pontos[0].time).toBe(6 + 19);
  });
});
