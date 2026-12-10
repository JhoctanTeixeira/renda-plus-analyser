import { describe, expect, it } from 'vitest';
import { formatarDataSgs, interpretarSelic } from './selic';

const HOJE = new Date(2026, 11, 10, 15, 0);

describe('interpretarSelic', () => {
  it('a data é o primeiro dia da taxa atual, ou seja, o último ajuste', () => {
    const resposta = [
      { data: '06/08/2026', valor: '14' },
      { data: '07/08/2026', valor: '14' },
      { data: '17/09/2026', valor: '13.75' },
      { data: '18/09/2026', valor: '13.75' },
      { data: '09/12/2026', valor: '13.75' },
    ];
    expect(interpretarSelic(resposta, HOJE)).toEqual({ taxa: 13.75, desde: '17/09/2026' });
  });

  it('sem ajuste na janela, a data é o início da janela consultada', () => {
    const resposta = [
      { data: '01/12/2026', valor: '13.75' },
      { data: '09/12/2026', valor: '13.75' },
    ];
    expect(interpretarSelic(resposta, HOJE)).toEqual({ taxa: 13.75, desde: '01/12/2026' });
  });

  it('ignora datas futuras, como as reuniões já publicadas do Copom', () => {
    const resposta = [
      { data: '09/12/2026', valor: '13.75' },
      { data: '27/01/2027', valor: '13.25' },
    ];
    expect(interpretarSelic(resposta, HOJE)).toEqual({ taxa: 13.75, desde: '09/12/2026' });
  });

  it('aceita o registro de hoje', () => {
    expect(interpretarSelic([{ data: '10/12/2026', valor: '13.75' }], HOJE)).toEqual({ taxa: 13.75, desde: '10/12/2026' });
  });

  it('devolve null quando não há registro até hoje ou o valor é inválido', () => {
    expect(interpretarSelic([], HOJE)).toBeNull();
    expect(interpretarSelic([{ data: '27/01/2027', valor: '13.75' }], HOJE)).toBeNull();
    expect(interpretarSelic([{ data: '09/12/2026', valor: 'x' }], HOJE)).toBeNull();
  });
});

describe('formatarDataSgs', () => {
  it('escreve a data no formato dd/mm/aaaa, com zeros à esquerda', () => {
    expect(formatarDataSgs(new Date(2026, 0, 5))).toBe('05/01/2026');
    expect(formatarDataSgs(new Date(2026, 11, 10))).toBe('10/12/2026');
  });
});
