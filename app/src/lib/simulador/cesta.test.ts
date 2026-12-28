import { describe, expect, it } from 'vitest';
import { aplicarAlteracaoPerna, curvasDaCesta, indiceDaOpcao, novaPernaParaCotacao, pernaComPremio, pernaDaOpcao, PERNA_NOVA } from './cesta';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';
import { chaveDaSerie } from './volatilidadeBrapi';

const OPCAO: OpcaoImportada = {
  ticker: 'PETRN386',
  tipo: 'put',
  mes: 2,
  strike: 37.48,
  situacao: 'ATM',
  premio: 0.75,
  volImplicita: 0.3,
  negocios: 4,
  precoAcao: 41.4,
  dataUltimoNegocio: '09/12/2026',
};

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

describe('alterar opção da cesta', () => {
  it('ao mudar para uma opção da planilha, traz prêmio e volatilidade dela', () => {
    const { perna, mensagem } = aplicarAlteracaoPerna({ ...PERNA_NOVA, strike: '30,00', vol: '40' }, { strike: '37,48' }, [OPCAO]);
    expect(perna.entrada).toBe('0,75');
    expect(perna.vol).toBe('30,00');
    expect(perna.qtd).toBe(PERNA_NOVA.qtd);
    expect(mensagem).toContain('PETRN386');
  });

  it('strike que não está na planilha limpa a volatilidade e avisa', () => {
    const { perna, mensagem } = aplicarAlteracaoPerna(PERNA_NOVA, { strike: '30,00' }, [OPCAO]);
    expect(perna.vol).toBe('');
    expect(mensagem).toBe('Strike 30,00 com vencimento 19/02/2027 não está na planilha importada.');
  });

  it('mudar só a quantidade não mexe em nada da planilha', () => {
    const { perna, mensagem } = aplicarAlteracaoPerna(PERNA_NOVA, { qtd: '300' }, [OPCAO]);
    expect(perna).toEqual({ ...PERNA_NOVA, qtd: '300' });
    expect(mensagem).toBeNull();
  });

  it('sem planilha, a entrada passa a ser o último negócio da brapi da nova série', () => {
    const series = { [chaveDaSerie('put', '19/02/2027')]: [{ strike: 40.5, simbolo: 'PETRN450', ultimo: 2.1 }] };
    const { perna } = aplicarAlteracaoPerna(PERNA_NOVA, { strike: '40,50' }, [], series);
    expect(perna.entrada).toBe('2,10');
  });

  it('a planilha tem prioridade sobre o último negócio da brapi', () => {
    const series = { [chaveDaSerie('put', '19/02/2027')]: [{ strike: 37.48, simbolo: 'PETRN386', ultimo: 1.2 }] };
    const { perna } = aplicarAlteracaoPerna(PERNA_NOVA, { strike: '37,48' }, [OPCAO], series);
    expect(perna.entrada).toBe('0,75');
  });

  it('sem planilha nem último negócio, a entrada fica vazia e não guarda a da opção anterior', () => {
    const { perna } = aplicarAlteracaoPerna(PERNA_NOVA, { strike: '41,00' }, [], {});
    expect(perna.entrada).toBe('');
    const semNegocio = { [chaveDaSerie('put', '19/02/2027')]: [{ strike: 41, simbolo: 'PETRN410', ultimo: null }] };
    expect(aplicarAlteracaoPerna(PERNA_NOVA, { strike: '41,00' }, [], semNegocio).perna.entrada).toBe('');
  });
});

describe('preço de entrada da cesta', () => {
  it('entrada vazia usa o prêmio da planilha; digitada, vale a digitada', () => {
    expect(pernaComPremio({ ...PERNA_NOVA, entrada: '' }, [OPCAO]).entrada).toBe('0,75');
    expect(pernaComPremio({ ...PERNA_NOVA, entrada: '0,90' }, [OPCAO]).entrada).toBe('0,90');
  });
});

describe('opção nova', () => {
  it('sugere o strike mais próximo de R$ 2,00 abaixo da cotação', () => {
    expect(novaPernaParaCotacao(40.96, [36.98, 38.98, 42.98]).strike).toBe('38,98');
  });

  it('sem cotação ou sem strikes, usa o exemplo inicial', () => {
    expect(novaPernaParaCotacao(0, [36.98])).toEqual(PERNA_NOVA);
    expect(novaPernaParaCotacao(40, [])).toEqual(PERNA_NOVA);
  });
});
