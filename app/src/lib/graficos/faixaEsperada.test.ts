import { describe, expect, it } from 'vitest';
import { faixaEsperada } from './faixaEsperada';

describe('faixaEsperada', () => {
  it('sem dias restantes, a faixa é o próprio preço', () => {
    expect(faixaEsperada(40, 0.3, 0)).toEqual({ superior: 40, inferior: 40 });
  });

  it('a faixa é simétrica em log em torno do preço', () => {
    const f = faixaEsperada(40, 0.3, 60);
    expect(Math.log(f.superior / 40)).toBeCloseTo(-Math.log(f.inferior / 40), 10);
  });

  it('a faixa cresce com a volatilidade e com o prazo', () => {
    const base = faixaEsperada(40, 0.3, 60);
    expect(faixaEsperada(40, 0.5, 60).superior).toBeGreaterThan(base.superior);
    expect(faixaEsperada(40, 0.3, 120).superior).toBeGreaterThan(base.superior);
  });

  it('usa 252 dias úteis por ano: um ano inteiro com 30% de volatilidade', () => {
    const f = faixaEsperada(100, 0.3, 252);
    expect(f.superior).toBeCloseTo(100 * Math.exp(0.3), 10);
    expect(f.inferior).toBeCloseTo(100 * Math.exp(-0.3), 10);
  });
});
