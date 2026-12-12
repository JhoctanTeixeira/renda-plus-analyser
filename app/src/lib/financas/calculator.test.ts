import { describe, expect, it } from 'vitest';
import { calculate } from './calculator';
import { parseBR, formatBRL } from '../formatacao/numbers';

const base = { premio: 0.76, qtd: 100, strike: 38.73, garantia: NaN, preco: NaN, recompra: NaN, dias: 30, taxa: 0.1375 };

describe('parseBR', () => {
  it('lê formato brasileiro', () => {
    expect(parseBR('R$ 1.234,56')).toBe(1234.56);
    expect(parseBR('0,76')).toBe(0.76);
    expect(parseBR('14.5')).toBe(14.5);
    expect(parseBR('')).toBeNaN();
  });
  it('formata em R$', () => {
    expect(formatBRL(3873)).toBe('R$ 3.873,00');
  });
});

describe('calculate', () => {
  it('garantia informada substitui strike × quantidade', () => {
    const r = calculate({ ...base, garantia: 5000 });
    expect(r.garantia).toBe(5000);
    expect(r.retorno).toBeCloseTo((r.resultado / 5000) * 100, 6);
  });
  it('sem exercício: resultado é o prêmio total, com juros da garantia', () => {
    const r = calculate(base);
    expect(r.garantia).toBeCloseTo(3873, 2);
    expect(r.resultado).toBeCloseTo(76, 2);
    expect(r.retorno).toBeCloseTo(1.9623, 3);
    expect(r.juros).toBeCloseTo(59.86, 2);
    expect(r.maximo).toBeCloseTo(1.9623, 3);
  });
  it('juros e anualizado usam 252 dias úteis por ano, como o simulador', () => {
    const r = calculate(base);
    expect(r.anual).toBeCloseTo((r.retorno * 252) / 30, 6);
    expect(r.anualTotal).toBeCloseTo((r.total * 252) / 30, 6);
    expect(r.juros).toBeCloseTo(3873 * ((1.1375 ** (30 / 252)) - 1), 6);
  });
  it('com preço abaixo do strike, desconta a perda', () => {
    const r = calculate({ ...base, preco: 35 });
    expect(r.resultado).toBeCloseTo((0.76 - (38.73 - 35)) * 100, 2);
  });
  it('com recompra, usa o valor da recompra', () => {
    const r = calculate({ ...base, recompra: 0.2 });
    expect(r.resultado).toBeCloseTo((0.76 - 0.2) * 100, 2);
  });
  it('sem dias: sem anualizado e sem juros', () => {
    const r = calculate({ ...base, dias: NaN });
    expect(r.juros).toBe(0);
    expect(r.anual).toBeNaN();
    expect(r.anualTotal).toBeNaN();
  });
});

describe('premio mais juros', () => {
  it('soma o prêmio (resultado) com os juros da garantia', () => {
    const r = calculate(base);
    expect(r.premioMaisJuros).toBeCloseTo(r.resultado + r.juros, 6);
  });
  it('sem dias até o vencimento, a soma é só o prêmio', () => {
    const r = calculate({ ...base, dias: NaN });
    expect(r.juros).toBe(0);
    expect(r.premioMaisJuros).toBeCloseTo(r.resultado, 6);
  });
});
