import { describe, expect, it } from 'vitest';
import { valorNoPasso } from './contagem';

describe('valorNoPasso', () => {
  it('começa no valor de partida e termina no valor final', () => {
    expect(valorNoPasso(10, 20, 0)).toBe(10);
    expect(valorNoPasso(10, 20, 1)).toBe(20);
  });

  it('passa da metade antes da metade do tempo (desaceleração)', () => {
    expect(valorNoPasso(0, 100, 0.5)).toBeGreaterThan(50);
  });

  it('valores fora de 0 a 1 são limitados', () => {
    expect(valorNoPasso(0, 100, -1)).toBe(0);
    expect(valorNoPasso(0, 100, 2)).toBe(100);
  });
});
