import { describe, expect, it } from 'vitest';
import { paramsDaCesta } from './cesta';
import {
  calcularTrava,
  chaveDaVendaTrava,
  curvasDaTrava,
  equilibrioDaVenda,
  montarTrava,
  PERNA_COMPRA_PADRAO,
  pernaTravaDe,
  sugerirCompraImportada,
  sugerirCompraPelaRegra,
  type PernaTrava,
} from './trava';
import type { ParamsPerna, PricingParams, SavedLeg } from './simulator';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';

const VENDA_EXEMPLO: SavedLeg = { cv: 'venda', qtd: '1000', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,88', vol: '' };
const venda: PernaTrava = { strike: 37.48, premio: 0.88, quantidade: 1000 };
const compra: PernaTrava = { strike: 35, premio: 0.25, quantidade: 1000 };

const vendaCom = (strike: string, entrada: string): SavedLeg => ({ ...VENDA_EXEMPLO, strike, entrada });

const opcao = (strike: number, premio: number, extra: Partial<OpcaoImportada> = {}): OpcaoImportada => ({
  ticker: `PUT${strike}`,
  tipo: 'put',
  mes: 2,
  strike,
  situacao: null,
  premio,
  volImplicita: 0.3,
  negocios: 1,
  precoAcao: 39,
  dataUltimoNegocio: null,
  vencimento: '19/02/2027',
  diasVencimento: 43,
  ...extra,
});

describe('chaveDaVendaTrava', () => {
  it('muda quando o strike ou o vencimento da venda muda', () => {
    expect(chaveDaVendaTrava(vendaCom('37,48', '0,88'))).not.toBe(chaveDaVendaTrava(vendaCom('36,98', '0,88')));
    expect(chaveDaVendaTrava({ ...VENDA_EXEMPLO, venc: '18/06/2027' })).not.toBe(chaveDaVendaTrava(VENDA_EXEMPLO));
  });

  it('não muda quando só o preço de entrada muda', () => {
    expect(chaveDaVendaTrava(vendaCom('37,48', '0,88'))).toBe(chaveDaVendaTrava(vendaCom('37,48', '0,90')));
  });

  it('é vazia sem venda', () => {
    expect(chaveDaVendaTrava(null)).toBe('');
  });
});

describe('calcularTrava', () => {
  it('caso de referência: crédito, largura, perda máxima e breakeven', () => {
    const resultado = calcularTrava(venda, compra);
    expect(resultado?.creditoLiquido).toBeCloseTo(0.63);
    expect(resultado?.largura).toBeCloseTo(2.48);
    expect(resultado?.perdaMaxima).toBeCloseTo(1850);
    expect(resultado?.breakeven).toBeCloseTo(36.85);
  });

  it('com a compra no equilíbrio da venda, a perda máxima é o prêmio pago pela compra', () => {
    const compraNoEquilibrio: PernaTrava = { strike: 36.6, premio: 0.3, quantidade: 1000 };
    const resultado = calcularTrava(venda, compraNoEquilibrio);
    expect(resultado?.perdaMaxima).toBeCloseTo(300);
    expect(resultado?.breakeven).toBeCloseTo(36.9);
  });

  it('o equilíbrio da venda é o strike menos o prêmio recebido', () => {
    expect(equilibrioDaVenda(vendaCom('37,48', '0,88'))).toBeCloseTo(36.6);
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

describe('montarTrava', () => {
  it('a compra herda lado, tipo, vencimento e quantidade da venda', () => {
    const [, compraMontada] = montarTrava(VENDA_EXEMPLO, PERNA_COMPRA_PADRAO);
    expect(compraMontada).toEqual({ cv: 'compra', qtd: '1000', tipo: 'put', venc: '19/02/2027', strike: '35,00', entrada: '0,25', vol: '' });
  });

  it('a venda fica como a posição, na primeira posição', () => {
    expect(montarTrava(VENDA_EXEMPLO, PERNA_COMPRA_PADRAO)[0]).toBe(VENDA_EXEMPLO);
  });

  it('o exemplo inicial forma uma trava válida', () => {
    const [v, c] = montarTrava(VENDA_EXEMPLO, PERNA_COMPRA_PADRAO).map(pernaTravaDe);
    expect(calcularTrava(v, c)).not.toBeNull();
  });

  it('converte os campos digitados em números', () => {
    expect(pernaTravaDe(VENDA_EXEMPLO)).toEqual({ strike: 37.48, premio: 0.88, quantidade: 1000 });
  });
});

describe('curvasDaTrava', () => {
  const params = paramsDaCesta(montarTrava(VENDA_EXEMPLO, PERNA_COMPRA_PADRAO), { S: 36, r: 0.1375 } as PricingParams, []) as [
    ParamsPerna,
    ParamsPerna,
  ];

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

describe('sugerirCompraImportada', () => {
  it('escolhe o strike mais próximo do equilíbrio da venda (37,48 - 0,88 = 36,60), com o prêmio da própria opção', () => {
    const compraSugerida = sugerirCompraImportada([opcao(35, 0.25), opcao(36.5, 0.5), opcao(40, 1.6)], vendaCom('37,48', '0,88'));
    expect(compraSugerida).toMatchObject({ strike: '36,50', entrada: '0,50' });
  });

  it('só considera PUTs com prêmio menor que o da venda', () => {
    const compraSugerida = sugerirCompraImportada([opcao(37.48, 0.88), opcao(36.5, 0.5), opcao(36.2, 0.3)], vendaCom('37,48', '0,88'));
    expect(compraSugerida?.strike).toBe('36,50');
  });

  it('não sugere compra com prêmio igual ou maior que o da venda (sem crédito)', () => {
    expect(sugerirCompraImportada([opcao(35, 1.0)], vendaCom('37,48', '0,88'))).toBeNull();
  });

  it('ignora PUTs de outro vencimento', () => {
    const outroVenc = opcao(35, 0.25, { vencimento: '18/06/2027', diasVencimento: 150 });
    expect(sugerirCompraImportada([outroVenc], vendaCom('37,48', '0,88'))).toBeNull();
  });

  it('ignora CALLs e opções sem prêmio', () => {
    const call = { ...opcao(35, 0.25), tipo: 'call' as const };
    const semPremio = opcao(35, null as unknown as number);
    expect(sugerirCompraImportada([call, semPremio], vendaCom('37,48', '0,88'))).toBeNull();
  });

  it('não sugere quando não há strike abaixo da venda', () => {
    expect(sugerirCompraImportada([opcao(40, 0.25)], vendaCom('37,48', '0,88'))).toBeNull();
  });
});

describe('sugerirCompraPelaRegra', () => {
  it('compra no strike mais próximo do equilíbrio da venda (37,00 - 0,50 = 36,50), com prêmio do modelo e volatilidade do exemplo', () => {
    const strikes = [33, 34, 35, 36, 37, 38, 39, 40];
    const compraSugerida = sugerirCompraPelaRegra(strikes, 39, 0.1375, vendaCom('37,00', '0,50'));
    expect(compraSugerida?.strike).toBe('36,00');
    expect(compraSugerida?.vol).toBe('32');
    expect(Number(compraSugerida?.entrada.replace(',', '.'))).toBeGreaterThan(0);
  });

  it('não forma sugestão quando não há strike abaixo da venda', () => {
    expect(sugerirCompraPelaRegra([40], 39, 0.1375, vendaCom('37,00', '0,50'))).toBeNull();
  });
});
