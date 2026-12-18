import { describe, expect, it } from 'vitest';
import { marcasDoEixo } from './marcasDoEixo';

describe('marcasDoEixo', () => {
  it('usa passos redondos e fica dentro do intervalo: de 24,01 a 56,03 dá marcas de 2,5 em 2,5', () => {
    expect(marcasDoEixo(24.01, 56.03)).toEqual([25, 27.5, 30, 32.5, 35, 37.5, 40, 42.5, 45, 47.5, 50, 52.5, 55]);
  });

  it('com intervalo pequeno, usa passos de centavos redondos', () => {
    expect(marcasDoEixo(0, 1, 5)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });

  it('não gera marca fora do intervalo nem com intervalo inválido', () => {
    expect(marcasDoEixo(5, 5)).toEqual([]);
    expect(marcasDoEixo(NaN, 10)).toEqual([]);
    expect(marcasDoEixo(-3, 3).every((v) => v >= -3 && v <= 3)).toBe(true);
  });
});
