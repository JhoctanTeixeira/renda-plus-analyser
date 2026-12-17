import { describe, expect, it } from 'vitest';
import { linhaDaPerna, totalDaCesta } from './linhaDaCesta';
import type { ParamsPerna } from './simulator';

const S = 38.91;

// Opção de exemplo: PUT de strike 36,73, prêmio de entrada 0,88 e 200 opções, com volatilidade de 32,2%
const venda: ParamsPerna = { tipo: 'put', signed: -1, K: 36.73, qtd: 200, entrada: 0.88, r: 0.1375, du: 46, vol: 0.322 };
const compra: ParamsPerna = { tipo: 'put', signed: 1, K: 35.23, qtd: 200, entrada: 0.55, r: 0.1375, du: 46, vol: 0.332 };

describe('linhaDaPerna', () => {
  it('venda recebe o prêmio e compra paga, como na tabela de referência', () => {
    expect(linhaDaPerna(venda, S).total).toBeCloseTo(176, 6);
    expect(linhaDaPerna(compra, S).total).toBeCloseTo(-110, 6);
  });

  it('delta da venda de PUT é positivo e o da compra de PUT é negativo', () => {
    expect(linhaDaPerna(venda, S).delta).toBeGreaterThan(0);
    expect(linhaDaPerna(compra, S).delta).toBeLessThan(0);
  });

  it('o delta vem multiplicado pela quantidade e pelo lado, como na soma da cesta', () => {
    const linha = linhaDaPerna(venda, S);
    expect(linha.delta / 200).toBeGreaterThan(0.2);
    expect(linha.delta / 200).toBeLessThan(0.3);
  });

  it('theta em percentual é positivo na venda e negativo na compra quando ambas estão fora do dinheiro', () => {
    expect(linhaDaPerna(venda, S).tetaPct).toBeGreaterThan(0);
    expect(linhaDaPerna(compra, S).tetaPct).toBeLessThan(0);
  });

  it('theta em percentual fica vazio sem preço de entrada', () => {
    expect(linhaDaPerna({ ...venda, entrada: 0 }, S).tetaPct).toBeNull();
  });

  it('a volatilidade usada é a da perna', () => {
    expect(linhaDaPerna(venda, S).volUsada).toBe(0.322);
  });
});

describe('totalDaCesta', () => {
  it('soma o fluxo e as gregas das linhas', () => {
    const linhas = [linhaDaPerna(venda, S), linhaDaPerna(compra, S)];
    const total = totalDaCesta(linhas);
    expect(total.total).toBeCloseTo(66, 6);
    expect(total.delta).toBeCloseTo(linhas[0].delta + linhas[1].delta, 9);
    expect(total.teta).toBeCloseTo(linhas[0].teta + linhas[1].teta, 9);
  });

  it('sem linhas, todos os totais são zero', () => {
    expect(totalDaCesta([])).toEqual({ total: 0, delta: 0, gama: 0, teta: 0, vega: 0 });
  });
});
