import { describe, expect, it } from 'vitest';
import { comSinal, corDoValor, formatBRL, formatCompact, formatInput, parseBR } from './numbers';

describe('parseBR', () => {
  it('aceita o padrão brasileiro com vírgula decimal e ponto de milhar', () => {
    expect(parseBR('R$ 1.234,56')).toBeCloseTo(1234.56, 10);
    expect(parseBR('1234,56')).toBeCloseTo(1234.56, 10);
  });

  it('sem vírgula, ponto é decimal', () => {
    expect(parseBR('1.20')).toBeCloseTo(1.2, 10);
    expect(parseBR('14.5')).toBeCloseTo(14.5, 10);
  });

  it('ponto seguido de três dígitos é separador de milhar', () => {
    expect(parseBR('1.000')).toBe(1000);
    expect(parseBR('1.000.000')).toBe(1000000);
    expect(parseBR('R$ 2.500')).toBe(2500);
  });

  it('texto vazio ou inválido vira NaN', () => {
    expect(parseBR('')).toBeNaN();
    expect(parseBR('   ')).toBeNaN();
    expect(parseBR('abc')).toBeNaN();
  });
});

describe('formatInput', () => {
  it('formata com separador de milhar e as casas decimais pedidas', () => {
    expect(formatInput('5000', 2)).toBe('5.000,00');
    expect(formatInput('13.75', 2)).toBe('13,75');
    expect(formatInput('1000', 0)).toBe('1.000');
  });

  it('com moeda, põe o prefixo R$', () => {
    expect(formatInput('5000', 2, true)).toBe('R$ 5.000,00');
    expect(formatInput('0.63', 2, true)).toBe('R$ 0,63');
  });

  it('texto que não é número volta como foi digitado; vazio continua vazio', () => {
    expect(formatInput('abc', 2)).toBe('abc');
    expect(formatInput('', 2)).toBe('');
  });

  it('o resultado formatado volta a ser lido pelo mesmo valor', () => {
    expect(parseBR(formatInput('12345,6', 2))).toBeCloseTo(12345.6, 10);
  });
});

describe('formatCompact', () => {
  it('abrevia milhares e milhões para o eixo', () => {
    expect(formatCompact(1500)).toBe('1,5 mil');
    expect(formatCompact(2300000)).toBe('2,3 mi');
    expect(formatCompact(0)).toBe('0');
  });
});

describe('corDoValor', () => {
  it('positivo é verde, negativo é vermelho, zero e vazio não têm cor', () => {
    expect(corDoValor(5)).toBe('ganho.fg');
    expect(corDoValor(-5)).toBe('perda.fg');
    expect(corDoValor(0)).toBeUndefined();
    expect(corDoValor(null)).toBeUndefined();
  });
});

describe('formatBRL', () => {
  it('valor quase zero aparece como R$ 0,00, não R$ -0,00', () => {
    expect(formatBRL(-0.000001)).toBe('R$ 0,00');
    expect(formatBRL(-0)).toBe('R$ 0,00');
    expect(formatBRL(-1.5)).toBe('R$ -1,50');
  });
});

describe('comSinal', () => {
  it('põe + só em valor positivo', () => {
    expect(comSinal(2, '2,00%')).toBe('+2,00%');
    expect(comSinal(-2, '-2,00%')).toBe('-2,00%');
    expect(comSinal(0, '0,00%')).toBe('0,00%');
    expect(comSinal(null, '')).toBe('');
  });
});
