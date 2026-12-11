import { describe, expect, it } from 'vitest';
import { calculateRsi } from './rsi';

const serie = (valores: number[]) => valores.map((close, i) => ({ time: i + 1, close }));

describe('calculateRsi', () => {
  it('só começa quando há periodo + 1 fechamentos', () => {
    expect(calculateRsi(serie([1, 2, 3]), 3)).toEqual([]);
    expect(calculateRsi(serie([1, 2, 3, 4]), 3)).toHaveLength(1);
  });

  it('preço só subindo dá 100', () => {
    const r = calculateRsi(serie([1, 2, 3, 4, 5, 6]), 3);
    expect(r.every((p) => p.value === 100)).toBe(true);
  });

  it('preço só caindo dá 0', () => {
    const r = calculateRsi(serie([6, 5, 4, 3, 2, 1]), 3);
    expect(r.every((p) => p.value === 0)).toBe(true);
  });

  it('preço parado dá 50', () => {
    const r = calculateRsi(serie([5, 5, 5, 5, 5]), 3);
    expect(r.every((p) => p.value === 50)).toBe(true);
  });

  it('o primeiro valor é a média simples de ganhos e perdas do primeiro período', () => {
    // variações: +2, -1, +1 -> ganho médio 1, perda média 1/3 -> RSI = 100 - 100/(1+3) = 75
    const r = calculateRsi(serie([1, 3, 2, 3]), 3);
    expect(r[0].value).toBeCloseTo(75, 10);
  });
});
