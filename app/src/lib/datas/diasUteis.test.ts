import { describe, expect, it } from 'vitest';
import { diasCorridosEntre, diasUteisAte, diasUteisAteVencimento, diasUteisEntre, somarDiasCorridos } from './diasUteis';

// Meio-dia local: evita qualquer diferença de fuso ao montar a data de hoje
const em = (ano: number, mes: number, dia: number) => new Date(ano, mes - 1, dia, 12);

describe('diasUteisAte', () => {
  it('conta hoje e o vencimento', () => {
    expect(diasUteisAte('11/12/2026', em(2026, 12, 9))).toBe(3);
  });

  it('dá 47 dias úteis para 19/02/2027 em 09/12/2026 e um a menos no dia seguinte', () => {
    expect(diasUteisAte('19/02/2027', em(2026, 12, 9))).toBe(47);
    expect(diasUteisAte('19/02/2027', em(2026, 12, 10))).toBe(46);
  });

  it('pula o Carnaval (08 e 09/02/2027) e os fins de semana', () => {
    expect(diasUteisAte('10/02/2027', em(2027, 2, 5))).toBe(2);
  });

  it('conta o feriado de 07/09/2027 como dia sem pregão', () => {
    expect(diasUteisAte('17/09/2027', em(2026, 12, 9))).toBe(193);
  });

  it('dá zero para vencimento que já passou', () => {
    expect(diasUteisAte('11/12/2026', em(2026, 12, 12))).toBe(0);
  });

  it('confere os valores da lista de vencimentos em 09/12/2026', () => {
    const esperado: [string, number][] = [
      ['11/12/2026', 3], ['18/12/2026', 8], ['23/12/2026', 11], ['30/12/2026', 14], ['08/01/2027', 19],
      ['15/01/2027', 24], ['22/01/2027', 29], ['19/02/2027', 47], ['19/03/2027', 67], ['16/04/2027', 86],
      ['21/05/2027', 110], ['18/06/2027', 129], ['16/07/2027', 149], ['20/08/2027', 174], ['17/09/2027', 193],
      ['15/10/2027', 212], ['19/11/2027', 235],
    ];
    for (const [venc, dias] of esperado) {
      expect(diasUteisAte(venc, em(2026, 12, 9))).toBe(dias);
    }
  });
});

describe('datas do controle de tempo', () => {
  it('soma dias corridos e vira o mês e o ano', () => {
    expect(somarDiasCorridos('30/12/2026', 3)).toBe('02/01/2027');
    expect(somarDiasCorridos('10/12/2026', 0)).toBe('10/12/2026');
  });

  it('conta dias corridos entre duas datas, sem valor negativo', () => {
    expect(diasCorridosEntre('10/12/2026', '19/02/2027')).toBe(71);
    expect(diasCorridosEntre('19/02/2027', '10/12/2026')).toBe(0);
  });

  it('conta os dias úteis até o vencimento como o simulador, e dá nulo se o vencimento já passou ou está vazio', () => {
    expect(diasUteisAteVencimento('19/02/2027', '11/12/2026')).toBe(45);
    expect(diasUteisAteVencimento('10/12/2026', '11/12/2026')).toBeNull();
    expect(diasUteisAteVencimento('', '11/12/2026')).toBeNull();
  });

  it('conta dias úteis entre duas datas, incluindo as duas', () => {
    // Quinta 10/12, sexta 11, sábado 12, domingo 13 e segunda 14: três dias úteis
    expect(diasUteisEntre('10/12/2026', '14/12/2026')).toBe(3);
  });
});
