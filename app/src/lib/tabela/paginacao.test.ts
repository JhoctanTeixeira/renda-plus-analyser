import { describe, expect, it } from 'vitest';
import { faixaDaPagina, totalDePaginas } from './paginacao';

describe('faixaDaPagina', () => {
  it('mostra a primeira página a partir de 1', () => {
    expect(faixaDaPagina(0, 20, 565)).toEqual({ inicio: 1, fim: 20 });
  });

  it('corta a última página no total', () => {
    expect(faixaDaPagina(28, 20, 565)).toEqual({ inicio: 561, fim: 565 });
  });

  it('usa 0 a 0 quando não há linhas', () => {
    expect(faixaDaPagina(0, 20, 0)).toEqual({ inicio: 0, fim: 0 });
  });
});

describe('totalDePaginas', () => {
  it('arredonda para cima', () => {
    expect(totalDePaginas(565, 20)).toBe(29);
    expect(totalDePaginas(40, 20)).toBe(2);
  });

  it('mantém a página 1 quando a tabela está vazia', () => {
    expect(totalDePaginas(0, 20)).toBe(1);
  });
});
