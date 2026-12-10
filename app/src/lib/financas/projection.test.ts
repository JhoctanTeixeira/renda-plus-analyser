import { describe, expect, it } from 'vitest';
import { DEFAULT_PROJECTION, simulate, selicMensal } from './projection';

describe('projeção', () => {
  it('SELIC anual de 12% vira taxa mensal equivalente (juros compostos)', () => {
    expect(selicMensal(0.12)).toBeCloseTo(Math.pow(1.12, 1 / 12) - 1, 12);
  });

  it('só com SELIC, o saldo no fim de 12 meses rende exatamente a taxa anual', () => {
    const m = simulate({ aporteInicial: 1000, aporteMensal: 0, operacao: 0, selic: 0.12, meses: 12, extras: {} });
    expect(m[11].C).toBeCloseTo(1120, 6);
  });
});

describe('projeção: saldo sem taxas', () => {
  it('com operação e SELIC zeradas, o saldo é só o aporte acumulado', () => {
    const m = simulate({ ...DEFAULT_PROJECTION, aporteInicial: 1000, aporteMensal: 100, meses: 3 });
    expect(m.map((x) => x.C)).toEqual([1000, 1100, 1200]);
  });
});
