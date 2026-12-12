import { describe, expect, it } from 'vitest';
import { extremosDaLista } from './extremos';

describe('extremosDaLista', () => {
  it('acha a posição do maior e do menor valor', () => {
    expect(extremosDaLista([3, 9, -2, 5])).toEqual({ maior: 1, menor: 2 });
  });

  it('sem diferença entre os valores, não destaca nada', () => {
    expect(extremosDaLista([4, 4, 4])).toEqual({ maior: null, menor: null });
  });

  it('com menos de dois valores, não destaca nada', () => {
    expect(extremosDaLista([])).toEqual({ maior: null, menor: null });
    expect(extremosDaLista([7])).toEqual({ maior: null, menor: null });
  });
});
