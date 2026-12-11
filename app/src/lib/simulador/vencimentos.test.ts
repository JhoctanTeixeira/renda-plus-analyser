import { describe, expect, it } from 'vitest';
import { diasDoVencimento, EXPIRATIONS, opcoesVencimento } from './vencimentos';

describe('vencimentos', () => {
  it('a lista da plataforma começa no primeiro vencimento de dezembro de 2026', () => {
    expect(EXPIRATIONS).toHaveLength(17);
    expect(EXPIRATIONS[0]).toBe('11/12/2026');
  });

  it('data fora da lista não tem dias úteis', () => {
    expect(diasDoVencimento('01/01/2020')).toBe(0);
  });

  it('cada opção do seletor usa a data da lista e mostra os dias úteis do vencimento', () => {
    const opcoes = opcoesVencimento();
    expect(opcoes.map((o) => o.valor)).toEqual(EXPIRATIONS);
    for (const o of opcoes) {
      expect(o.label).toBe(`${o.valor} · ${diasDoVencimento(o.valor)} dias úteis`);
    }
  });
});
