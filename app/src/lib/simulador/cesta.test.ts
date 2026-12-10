import { describe, expect, it } from 'vitest';
import { curvasDaCesta, indiceDaOpcao, pernaDaOpcao, PERNA_NOVA } from './cesta';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';

const OPCAO: OpcaoImportada = { ticker: 'PETRN386', tipo: 'put', mes: 2, strike: 37.48, situacao: 'ATM', premio: 0.75, volImplicita: 0.3, negocios: 4, precoAcao: 41.4, dataUltimoNegocio: '09/12/2026' };

describe('cesta', () => {
  it('acha a opção importada que bate com a opção da cesta', () => {
    expect(indiceDaOpcao(PERNA_NOVA, [OPCAO])).toBe(0);
    expect(indiceDaOpcao({ ...PERNA_NOVA, strike: '30,00' }, [OPCAO])).toBe(-1);
  });

  it('preenche strike, prêmio e volatilidade a partir da opção, mantendo a quantidade', () => {
    const preenchida = pernaDaOpcao(PERNA_NOVA, OPCAO);
    expect(preenchida.strike).toBe('37,48');
    expect(preenchida.entrada).toBe('0,75');
    expect(preenchida.vol).toBe('30,00');
    expect(preenchida.qtd).toBe(PERNA_NOVA.qtd);
  });

  it('gera 81 pontos por curva, indo de 60% a 140% do preço atual', () => {
    const params = [{ tipo: 'put' as const, signed: -1, K: 37.48, qtd: 200, entrada: 0.75, r: 0.1375, du: 46, vol: 0.32 }];
    const curvas = curvasDaCesta(params, 40);
    expect(curvas.hoje).toHaveLength(81);
    expect(curvas.hoje[0].S).toBeCloseTo(24, 6);
    expect(curvas.hoje[80].S).toBeCloseTo(56, 6);
    expect(curvas.vencimento).toHaveLength(81);
  });
});
