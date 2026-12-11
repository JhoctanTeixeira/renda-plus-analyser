import { describe, expect, it } from 'vitest';
import { tempoDoVencimento } from './vencimento';

describe('tempoDoVencimento', () => {
  it('converte dd/mm/aaaa em segundos UTC do início do dia', () => {
    expect(tempoDoVencimento('19/02/2027')).toBe(Date.UTC(2027, 1, 19) / 1000);
  });

  it('devolve null para texto que não é uma data', () => {
    expect(tempoDoVencimento('')).toBeNull();
    expect(tempoDoVencimento('19/02')).toBeNull();
    expect(tempoDoVencimento('xx/02/2027')).toBeNull();
  });
});
