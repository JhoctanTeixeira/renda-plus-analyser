import { describe, expect, it } from 'vitest';
import { paramsDaCesta } from './cesta';
import { calcularTrava, curvasDaTrava, PERNAS_TRAVA_PADRAO, pernaTravaDe, pernasPelaRegra, sugerirTrava, type PernaTrava } from './trava';
import type { ParamsPerna, PricingParams } from './simulator';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';

const venda: PernaTrava = { strike: 37.48, premio: 0.88, quantidade: 1000 };
const compra: PernaTrava = { strike: 35, premio: 0.25, quantidade: 1000 };

describe('calcularTrava', () => {
  it('caso de referência: crédito, largura, perda máxima e breakeven', () => {
    const resultado = calcularTrava(venda, compra);
    expect(resultado?.creditoLiquido).toBeCloseTo(0.63);
    expect(resultado?.largura).toBeCloseTo(2.48);
    expect(resultado?.perdaMaxima).toBeCloseTo(1850);
    expect(resultado?.breakeven).toBeCloseTo(36.85);
  });

  it('o strike da compra precisa ser menor que o da venda', () => {
    expect(calcularTrava(venda, { ...compra, strike: 37.48 })).toBeNull();
    expect(calcularTrava(venda, { ...compra, strike: 38 })).toBeNull();
  });

  it('o crédito líquido precisa ser maior que zero', () => {
    expect(calcularTrava(venda, { ...compra, premio: 0.88 })).toBeNull();
    expect(calcularTrava(venda, { ...compra, premio: 0.95 })).toBeNull();
  });

  it('as duas pernas precisam ter a mesma quantidade, inteira e positiva', () => {
    expect(calcularTrava(venda, { ...compra, quantidade: 500 })).toBeNull();
    expect(calcularTrava({ ...venda, quantidade: 10.5 }, { ...compra, quantidade: 10.5 })).toBeNull();
    expect(calcularTrava({ ...venda, quantidade: 0 }, { ...compra, quantidade: 0 })).toBeNull();
  });
});

describe('pernas da trava', () => {
  it('converte os campos digitados em números', () => {
    expect(pernaTravaDe(PERNAS_TRAVA_PADRAO[0])).toEqual({ strike: 37.48, premio: 0.88, quantidade: 1000 });
  });

  it('o exemplo inicial forma uma trava válida', () => {
    const [venda, compra] = PERNAS_TRAVA_PADRAO.map(pernaTravaDe);
    expect(calcularTrava(venda, compra)).not.toBeNull();
  });
});

describe('curvasDaTrava', () => {
  const params = paramsDaCesta(PERNAS_TRAVA_PADRAO, { S: 36, r: 0.1375 } as PricingParams, []) as [ParamsPerna, ParamsPerna];

  it('gera 81 pontos por curva, de 60% a 140% do preço', () => {
    const curvas = curvasDaTrava(params, 36);
    expect(curvas.totalHoje).toHaveLength(81);
    expect(curvas.totalVencimento[0].S).toBeCloseTo(36 * 0.6);
    expect(curvas.totalVencimento.at(-1)?.S).toBeCloseTo(36 * 1.4);
  });

  it('a soma de hoje é a perna vendida mais a perna comprada em cada preço', () => {
    const curvas = curvasDaTrava(params, 36);
    curvas.totalHoje.forEach((ponto, i) => {
      expect(ponto.v).toBeCloseTo(curvas.vendaHoje[i].v + curvas.compraHoje[i].v, 6);
    });
  });
});

describe('sugerirTrava', () => {
  const opcao = (strike: number, premio: number, extra: Partial<OpcaoImportada> = {}): OpcaoImportada => ({
    ticker: `PUT${strike}`, tipo: 'put', mes: 2, strike, situacao: null, premio, volImplicita: 0.3, negocios: 1,
    precoAcao: 39, dataUltimoNegocio: null, vencimento: '19/02/2027', diasVencimento: 43, ...extra,
  });

  it('escolhe a PUT de strike mais alto abaixo da cotação para a venda e o strike imediatamente abaixo para a compra', () => {
    const pernas = sugerirTrava([opcao(35, 0.25), opcao(37.48, 0.88), opcao(40, 1.6)], 39);
    expect(pernas?.map((p) => [p.cv, p.strike, p.entrada])).toEqual([
      ['venda', '37,48', '0,88'],
      ['compra', '35,00', '0,25'],
    ]);
    expect(pernas?.every((p) => p.venc === '19/02/2027' && p.tipo === 'put')).toBe(true);
  });

  it('a venda segue o strike sugerido da cotação (o mais próximo de R$ 2,00 abaixo), como na cesta', () => {
    const pernas = sugerirTrava([opcao(37.2, 0.9), opcao(38.5, 1.3), opcao(35, 0.25)], 39);
    expect(pernas?.[0].strike).toBe('37,20');
    expect(pernas?.[1].strike).toBe('35,00');
  });

  it('a compra segue a largura de R$ 2,00 abaixo da venda, entre as PUTs com prêmio menor', () => {
    const pernas = sugerirTrava([opcao(37.48, 0.88), opcao(36.5, 0.5), opcao(35.4, 0.3)], 39);
    expect(pernas?.[1].strike).toBe('35,40');
  });

  it('prefere o vencimento mais próximo que tenha ao menos duas PUTs', () => {
    const longe = [opcao(35, 0.1, { vencimento: '18/06/2027', diasVencimento: 150 }), opcao(37, 0.4, { vencimento: '18/06/2027', diasVencimento: 150 })];
    const perto = [opcao(35, 0.25), opcao(37.48, 0.88)];
    const pernas = sugerirTrava([...longe, ...perto], 39);
    expect(pernas?.[0].venc).toBe('19/02/2027');
  });

  it('não sugere quando a compra não tem prêmio menor que a venda (sem crédito)', () => {
    expect(sugerirTrava([opcao(35, 1.0), opcao(37.48, 0.88)], 39)).toBeNull();
  });

  it('não sugere quando não há duas PUTs no mesmo vencimento ou nenhuma abaixo da cotação', () => {
    expect(sugerirTrava([opcao(35, 0.25)], 39)).toBeNull();
    expect(sugerirTrava([opcao(41, 1.2), opcao(43, 2)], 39)).toBeNull();
  });

  it('ignora CALLs e opções sem prêmio', () => {
    expect(sugerirTrava([opcao(35, 0.25), opcao(37.48, null as unknown as number), { ...opcao(38, 0.9), tipo: 'call' }], 39)).toBeNull();
  });
});

describe('pernasPelaRegra', () => {
  it('venda no strike sugerido da cotação e compra a R$ 2,00 abaixo da venda, com prêmios do modelo menores para a compra', () => {
    const strikes = [33, 34, 35, 36, 37, 38, 39, 40];
    const pernas = pernasPelaRegra(strikes, 39, 0.1375, '19/02/2027');
    expect(pernas?.map((p) => [p.cv, p.strike])).toEqual([
      ['venda', '37,00'],
      ['compra', '35,00'],
    ]);
    const [venda, compra] = pernas ?? [];
    expect(Number(venda?.entrada.replace(',', '.'))).toBeGreaterThan(Number(compra?.entrada.replace(',', '.')));
  });

  it('não forma trava quando não há strike abaixo da venda', () => {
    expect(pernasPelaRegra([40], 39, 0.1375, '19/02/2027')).toBeNull();
  });
});
