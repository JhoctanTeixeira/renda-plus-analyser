import { describe, expect, it } from 'vitest';
import { calculateBollinger } from './bollinger';

describe('Bollinger', () => {
  it('a banda do meio é a média simples da janela', () => {
    const dados = [1, 2, 3, 4, 5].map((c, i) => ({ time: i + 1, open: c, high: c, low: c, close: c }));
    const b = calculateBollinger(dados, 3, 2);
    expect(b.media.map((p) => p.value)).toEqual([2, 3, 4]);
    expect(b.superior[0].value).toBeCloseTo(2 + 2 * Math.sqrt(2 / 3), 6);
  });
});
