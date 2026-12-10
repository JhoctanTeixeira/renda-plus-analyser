import { describe, expect, it } from 'vitest';
import { bs, normalCDF, impliedVolatility } from './financas/blackScholes';
import { calculateBollinger } from './graficos/bollinger';
import { calculateOperation, INITIAL_OPERATIONS } from './financas/operations';
import { DEFAULT_PROJECTION, simulate } from './financas/projection';
import { toCandles } from './mercado/brapi';

describe('normalCDF', () => {
  it('bate com valores conhecidos', () => {
    expect(normalCDF(0)).toBeCloseTo(0.5, 6);
    expect(normalCDF(1.96)).toBeCloseTo(0.975, 3);
  });
});

describe('Black-Scholes', () => {
  it('put e call respeitam a paridade put-call', () => {
    const S = 35, K = 36, T = 0.25, vol = 0.3, r = 0.13;
    const c = bs('call', S, K, T, vol, r).preco;
    const p = bs('put', S, K, T, vol, r).preco;
    expect(c - p).toBeCloseTo(S - K * Math.exp(-r * T), 6);
  });
  it('volatilidade implícita recupera a volatilidade usada no preço', () => {
    const preco = bs('put', 35, 36, 0.25, 0.3, 0.13).preco;
    expect(impliedVolatility('put', 35, 36, 0.25, 0.13, preco)).toBeCloseTo(0.3, 3);
  });
});

describe('Bollinger', () => {
  it('a banda do meio é a média simples da janela', () => {
    const dados = [1, 2, 3, 4, 5].map((c, i) => ({ time: i + 1, open: c, high: c, low: c, close: c }));
    const b = calculateBollinger(dados, 3, 2);
    expect(b.media.map((p) => p.value)).toEqual([2, 3, 4]);
    expect(b.superior[0].value).toBeCloseTo(2 + 2 * Math.sqrt(2 / 3), 6);
  });
});

describe('operações', () => {
  it('calcula o lote da primeira operação da planilha', () => {
    const c = calculateOperation(INITIAL_OPERATIONS[0]);
    expect(c.lote).toBeCloseTo((0.63 - 0.05) * 200 * 0.85, 6);
    expect(c.sp).toBeCloseTo(29.98 - 0.63, 6);
  });
  it('sem campos preenchidos, nada é calculado', () => {
    const vazia = { data: '', ativo: '', strike: '', premio: '', custo: '', tipo: 'PUT', multiplicador: '', imposto: '' };
    expect(calculateOperation(vazia).lote).toBeNull();
  });
});

describe('projeção', () => {
  it('com operação e SELIC zeradas, o saldo é só o aporte acumulado', () => {
    const m = simulate({ ...DEFAULT_PROJECTION, aporteInicial: 1000, aporteMensal: 100, meses: 3 });
    expect(m.map((x) => x.C)).toEqual([1000, 1100, 1200]);
  });
});

describe('candles', () => {
  it('converte milissegundos, ordena e remove datas repetidas', () => {
    const c = toCandles([
      { date: 2000000000000, open: 2, high: 2, low: 2, close: 2 },
      { date: 1000000000500, open: 1, high: 1, low: 1, close: 1 },
      { date: 1000000000900, open: 1, high: 1, low: 1, close: 1 },
    ]);
    expect(c.map((x) => x.time)).toEqual([1000000000, 2000000000]);
  });
});
