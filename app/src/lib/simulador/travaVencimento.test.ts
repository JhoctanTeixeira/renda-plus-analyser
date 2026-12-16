import { describe, expect, it } from 'vitest';
import { resultadosNoVencimento } from './travaVencimento';

// Caso de referência do app: venda PUT strike 36,98 prêmio 0,83; compra PUT strike 35,98 prêmio 0,63; 200 opções
const venda = { strike: 36.98, premio: 0.83, quantidade: 200 };
const compra = { strike: 35.98, premio: 0.63, quantidade: 200 };

describe('resultadosNoVencimento', () => {
  it('sem preço da ação no vencimento não calcula', () => {
    expect(resultadosNoVencimento(venda, compra, NaN)).toBeNull();
  });

  it('ação acima do strike vendido: fica o prêmio líquido; sem a trava, o prêmio inteiro', () => {
    const r = resultadosNoVencimento(venda, compra, 39.04);
    expect(r?.pura).toBeCloseTo(166, 6);
    expect(r?.comTrava).toBeCloseTo(40, 6);
  });

  it('ação entre os strikes: a venda perde e a trava ainda segura o crédito', () => {
    const r = resultadosNoVencimento(venda, compra, 36.15);
    expect(r?.pura).toBeCloseTo(0, 6);
    expect(r?.comTrava).toBeCloseTo(-126, 6);
  });

  it('ação abaixo dos dois strikes: a perda da trava fica limitada', () => {
    const r = resultadosNoVencimento(venda, compra, 30);
    expect(r?.pura).toBeCloseTo(-1230, 6);
    expect(r?.comTrava).toBeCloseTo(-160, 6);
  });
});
