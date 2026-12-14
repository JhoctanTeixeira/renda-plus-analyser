import { describe, expect, it } from 'vitest';
import { bs, normalCDF, impliedVolatility } from './blackScholes';

describe('normalCDF', () => {
  it('bate com valores conhecidos', () => {
    expect(normalCDF(0)).toBeCloseTo(0.5, 6);
    expect(normalCDF(1.96)).toBeCloseTo(0.975, 3);
  });
});

describe('Black-Scholes', () => {
  it('put e call respeitam a paridade put-call', () => {
    const S = 35,
      K = 36,
      T = 0.25,
      vol = 0.3,
      r = 0.13;
    const c = bs('call', S, K, T, vol, r).preco;
    const p = bs('put', S, K, T, vol, r).preco;
    expect(c - p).toBeCloseTo(S - K * Math.exp(-r * T), 6);
  });
  it('volatilidade implícita recupera a volatilidade usada no preço', () => {
    const preco = bs('put', 35, 36, 0.25, 0.3, 0.13).preco;
    expect(impliedVolatility('put', 35, 36, 0.25, 0.13, preco)).toBeCloseTo(0.3, 3);
  });
});
