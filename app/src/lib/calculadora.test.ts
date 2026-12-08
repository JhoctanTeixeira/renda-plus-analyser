import { describe, expect, it } from 'vitest';
import { calcular } from './calculadora';
import { parseBR, brl } from './numeros';

const base = { premio: 0.76, qtd: 100, strike: 38.73, preco: NaN, recompra: NaN, dias: 30, taxa: 0.1375 };

describe('parseBR', () => {
  it('lê formato brasileiro', () => {
    expect(parseBR('R$ 1.234,56')).toBe(1234.56);
    expect(parseBR('0,76')).toBe(0.76);
    expect(parseBR('14.5')).toBe(14.5);
    expect(parseBR('')).toBeNaN();
  });
  it('formata em R$', () => {
    expect(brl(3873)).toBe('R$ 3.873,00');
  });
});

describe('calcular', () => {
  it('sem exercício: resultado é o prêmio total, com juros da garantia', () => {
    const r = calcular(base);
    expect(r.garantia).toBeCloseTo(3873, 2);
    expect(r.resultado).toBeCloseTo(76, 2);
    expect(r.retorno).toBeCloseTo(1.9623, 3);
    expect(r.juros).toBeCloseTo(41.23, 2);
    expect(r.maximo).toBeCloseTo(1.9623, 3);
  });
  it('com preço abaixo do strike, desconta a perda', () => {
    const r = calcular({ ...base, preco: 35 });
    expect(r.resultado).toBeCloseTo((0.76 - (38.73 - 35)) * 100, 2);
  });
  it('com recompra, usa o valor da recompra', () => {
    const r = calcular({ ...base, recompra: 0.2 });
    expect(r.resultado).toBeCloseTo((0.76 - 0.2) * 100, 2);
  });
  it('sem dias: sem anualizado e sem juros', () => {
    const r = calcular({ ...base, dias: NaN });
    expect(r.juros).toBe(0);
    expect(r.anual).toBeNaN();
    expect(r.anualTotal).toBeNaN();
  });
});
