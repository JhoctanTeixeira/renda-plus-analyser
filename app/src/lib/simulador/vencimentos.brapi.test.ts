import { describe, expect, it } from 'vitest';
import { opcoesDeVencimentoBrapi } from './vencimentos';

describe('opcoesDeVencimentoBrapi', () => {
  it('converte AAAA-MM-DD para dd/mm/aaaa e ordena pela data', () => {
    const opcoes = opcoesDeVencimentoBrapi(['2027-02-19', '2026-12-30']);
    expect(opcoes.map((o) => o.valor)).toEqual(['30/12/2026', '19/02/2027']);
    expect(opcoes[0].label.startsWith('30/12/2026 · ')).toBe(true);
    expect(opcoes[0].label.endsWith(' dias úteis')).toBe(true);
  });

  it('lista vazia devolve lista vazia', () => {
    expect(opcoesDeVencimentoBrapi([])).toEqual([]);
  });
});
