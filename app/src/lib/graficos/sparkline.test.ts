import { describe, expect, it } from 'vitest';
import { caminhoDaLinha, variacaoDaSerie } from './sparkline';

describe('caminhoDaLinha', () => {
  it('sem dados suficientes, não há caminho', () => {
    expect(caminhoDaLinha([], 50, 20)).toBe('');
    expect(caminhoDaLinha([10], 50, 20)).toBe('');
  });

  it('escala o menor valor para a base e o maior para o topo', () => {
    expect(caminhoDaLinha([1, 3], 50, 20)).toBe('M0.0 20.0 L50.0 0.0');
  });

  it('valores iguais ficam no meio da caixa, sem divisão por zero', () => {
    expect(caminhoDaLinha([5, 5, 5], 20, 10)).toBe('M0.0 10.0 L10.0 10.0 L20.0 10.0');
  });
});

describe('variacaoDaSerie', () => {
  it('é a diferença entre o último e o primeiro valor', () => {
    expect(variacaoDaSerie([38, 40, 37, 39.5])).toBeCloseTo(1.5);
    expect(variacaoDaSerie([38, 36])).toBeCloseTo(-2);
  });

  it('sem dados suficientes, é zero', () => {
    expect(variacaoDaSerie([])).toBe(0);
    expect(variacaoDaSerie([38])).toBe(0);
  });
});
