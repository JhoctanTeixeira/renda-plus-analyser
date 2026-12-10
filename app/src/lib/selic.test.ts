import { describe, expect, it } from 'vitest';
import { interpretarSelic } from './selic';

describe('interpretarSelic', () => {
  it('lê o último valor da série, com o ponto decimal do Banco Central', () => {
    expect(interpretarSelic([{ data: '27/01/2027', valor: '13.75' }])).toEqual({ taxa: 13.75, data: '27/01/2027' });
  });

  it('devolve null quando a série vem vazia ou com valor inválido', () => {
    expect(interpretarSelic([])).toBeNull();
    expect(interpretarSelic([{ data: '27/01/2027', valor: 'x' }])).toBeNull();
  });
});
