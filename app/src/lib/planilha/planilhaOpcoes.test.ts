import { describe, expect, it } from 'vitest';
import {
  acharOpcao, estadoDaOpcao, interpretarTicker, lerOpcoesPlanilha, mensagemDaOpcao, mesclarOpcoes, mesDoVencimento, type OpcaoImportada,
} from './planilhaOpcoes';

const CABECALHO = [
  'Ticker', 'F.M.', 'Mod.', 'Strike', 'A/I/OTM', 'Dist. (%) do Strike', 'Último', 'Var. (%)',
  'Data/Hora', 'Núm. de Neg.', 'Vol. Financeiro', 'Vol. Impl. (%)', 'Delta', 'Gamma',
];

// Linha real da planilha de PETR4 (PETRN40), com números como o Excel os entrega
const LINHA_PETRN40 = ['PETRN40', null, 'E', 37.98, 'OTM', -0.0643, 0.83, 0.2769, null, 7, 14666, 0.3244, -0.2329, 0.0538];

const OPCAO: OpcaoImportada = {
  ticker: 'PETRN40', tipo: 'put', mes: 2, strike: 37.98, situacao: 'OTM', premio: 0.83, volImplicita: 0.3244,
  negocios: 7, precoAcao: 40.59, dataUltimoNegocio: '07/12/2026',
};

describe('interpretarTicker', () => {
  it('lê tipo e mês pela quinta letra: A a L são calls e M a X são puts', () => {
    expect(interpretarTicker('PETRN389')).toEqual({ tipo: 'put', mes: 2 });
    expect(interpretarTicker('PETRA40')).toEqual({ tipo: 'call', mes: 1 });
    expect(interpretarTicker('PETRL40')).toEqual({ tipo: 'call', mes: 12 });
    expect(interpretarTicker('PETRX10')).toEqual({ tipo: 'put', mes: 12 });
  });

  it('aceita minúsculas e recusa códigos fora do padrão', () => {
    expect(interpretarTicker('petrn40')).toEqual({ tipo: 'put', mes: 2 });
    expect(interpretarTicker('PETR4')).toBeNull();
    expect(interpretarTicker('PETRZ10')).toBeNull();
    expect(interpretarTicker('')).toBeNull();
  });
});

describe('lerOpcoesPlanilha', () => {
  it('lê as colunas pelo nome, depois das linhas de título, e converte a linha da B3', () => {
    const { opcoes, ignoradas } = lerOpcoesPlanilha([
      ['Opções PETR4 - CALLs e PUTs - lista, pesquisa e cotações'],
      [],
      CABECALHO,
      LINHA_PETRN40,
    ]);
    expect(ignoradas).toBe(0);
    expect(opcoes).toHaveLength(1);
    expect(opcoes[0]).toMatchObject({ ticker: 'PETRN40', tipo: 'put', mes: 2, strike: 37.98, premio: 0.83, negocios: 7 });
    expect(opcoes[0].volImplicita).toBeCloseTo(0.3244, 4);
    expect(opcoes[0].precoAcao).toBeCloseTo(40.59, 2);
  });

  it('lê a situação ITM, ATM ou OTM da coluna A/I/OTM', () => {
    const linhaAtm = ['PETRN43', null, 'E', 39.98, 'atm', -0.015, 1.45];
    const [otm, atm] = lerOpcoesPlanilha([CABECALHO, LINHA_PETRN40, linhaAtm]).opcoes;
    expect(otm.situacao).toBe('OTM');
    expect(atm.situacao).toBe('ATM');
  });

  it('deixa a situação em branco quando a célula não é ITM, ATM ou OTM', () => {
    const linhaSemSituacao = ['PETRN43', null, 'E', 39.98, '', -0.015, 1.45];
    const [opcao] = lerOpcoesPlanilha([CABECALHO, linhaSemSituacao]).opcoes;
    expect(opcao.situacao).toBeNull();
  });

  it('lê a data do último negócio, mesmo como data do Excel ou como texto', () => {
    const linhaComData: unknown[] = [...LINHA_PETRN40];
    linhaComData[8] = new Date(Date.UTC(2026, 11, 8));
    const [doExcel] = lerOpcoesPlanilha([CABECALHO, linhaComData]).opcoes;
    expect(doExcel.dataUltimoNegocio).toBe('08/12/2026');

    const linhaComTexto = [...LINHA_PETRN40];
    linhaComTexto[8] = '07/12/2026 12:34:27';
    const [doTexto] = lerOpcoesPlanilha([CABECALHO, linhaComTexto]).opcoes;
    expect(doTexto.dataUltimoNegocio).toBe('07/12/2026');
  });

  it('aceita números em texto do padrão brasileiro, com percentuais em pontos (CSV)', () => {
    const linhaCsv = ['PETRN40', '', 'E', '37,98', 'OTM', '-6,43%', '0,83', '27,69%', '', '7', '14666', '32,44', '-0,2329', '0,0538'];
    const [opcao] = lerOpcoesPlanilha([CABECALHO, linhaCsv]).opcoes;
    expect(opcao.premio).toBe(0.83);
    expect(opcao.volImplicita).toBeCloseTo(0.3244, 4);
    expect(opcao.precoAcao).toBeCloseTo(40.59, 2);
  });

  it('conta como ignoradas as linhas sem série válida, mas não as linhas em branco', () => {
    const { opcoes, ignoradas } = lerOpcoesPlanilha([
      CABECALHO,
      LINHA_PETRN40,
      ['Total', null, null, 40, null, null],
      ['PETR4', null, null, 40, null, null],
      [],
    ]);
    expect(opcoes.map((o) => o.ticker)).toEqual(['PETRN40']);
    expect(ignoradas).toBe(2);
  });

  it('avisa quando faltam as colunas Ticker ou Strike', () => {
    expect(() => lerOpcoesPlanilha([['Papel', 'Preço'], ['PETRN40', 1]])).toThrow('Ticker');
    expect(() => lerOpcoesPlanilha([['Ticker', 'Preço'], ['PETRN40', 1]])).toThrow('Strike');
  });
});

describe('mesDoVencimento', () => {
  it('usa a 3ª sexta-feira da lista de vencimentos no mês da série', () => {
    expect(mesDoVencimento(2)).toBe('19/02/2027');
    expect(mesDoVencimento(12)).toBe('18/12/2026');
    expect(mesDoVencimento(1)).toBe('15/01/2027');
    expect(mesDoVencimento(5)).toBe('21/05/2027');
  });
});

describe('acharOpcao', () => {
  const OUTRA: OpcaoImportada = { ...OPCAO, ticker: 'PETRN43', strike: 39.98, premio: 1.45 };

  it('acha a opção pelo tipo, strike e vencimento da simulação', () => {
    expect(acharOpcao([OUTRA, OPCAO], { tipo: 'put', strike: 37.98, venc: '19/02/2027' })).toBe(OPCAO);
  });

  it('não acha quando strike, vencimento ou tipo não batem', () => {
    expect(acharOpcao([OPCAO], { tipo: 'put', strike: 37.99, venc: '19/02/2027' })).toBeNull();
    expect(acharOpcao([OPCAO], { tipo: 'put', strike: 37.98, venc: '18/12/2026' })).toBeNull();
    expect(acharOpcao([OPCAO], { tipo: 'call', strike: 37.98, venc: '19/02/2027' })).toBeNull();
  });
});

describe('estadoDaOpcao', () => {
  it('preenche strike, vencimento, cotação inferida, prêmio e volatilidade, sem mexer na quantidade', () => {
    expect(estadoDaOpcao(OPCAO)).toEqual({
      tipo: 'put', strike: 37.98, venc: '19/02/2027', cotacao: '40,59', entrada: '0,83', vol: '32,44',
    });
  });

  it('deixa de fora o que a planilha não traz e limpa a volatilidade', () => {
    const semDados = { ...OPCAO, premio: null, precoAcao: null, volImplicita: null };
    expect(estadoDaOpcao(semDados)).toEqual({ tipo: 'put', strike: 37.98, venc: '19/02/2027', vol: '' });
  });
});

describe('mensagemDaOpcao', () => {
  it('resume prêmio com a data do último negócio e a volatilidade', () => {
    expect(mensagemDaOpcao(OPCAO)).toBe('PETRN40: prêmio R$ 0,83 (último negócio em 07/12/2026), volatilidade 32,44%.');
  });

  it('omite a data quando a planilha não traz', () => {
    expect(mensagemDaOpcao({ ...OPCAO, dataUltimoNegocio: null })).toBe('PETRN40: prêmio R$ 0,83, volatilidade 32,44%.');
  });
});

describe('mesclarOpcoes', () => {
  it('atualiza o ticker já existente no mesmo lugar e acrescenta os novos no fim', () => {
    const atual = [{ ...OPCAO, ticker: 'PETRN40', premio: 1 }, { ...OPCAO, ticker: 'PETRN41', premio: 2 }];
    const nova = [{ ...OPCAO, ticker: 'PETRN41', premio: 3 }, { ...OPCAO, ticker: 'PETRN42', premio: 4 }];
    const resultado = mesclarOpcoes(atual, nova);
    expect(resultado.map((o) => o.ticker)).toEqual(['PETRN40', 'PETRN41', 'PETRN42']);
    expect(resultado[1].premio).toBe(3);
  });

  it('não duplica quando a mesma planilha é importada de novo', () => {
    expect(mesclarOpcoes([OPCAO], [OPCAO])).toHaveLength(1);
  });
});

describe('formato Opções.Net', () => {
  const CABECALHO_NET = [
    'Ação', 'Opção', 'FM', 'Mod.', 'Vencimento', 'Dias Corridos p/ Vencimento', 'Strike', 'Distância % do Strike',
    'Prêmio como % da última cotação', 'Último Negócio', 'Dias Atrás', 'Preço Fechamento', 'Vol. Impl. Últ. Negócio',
    'Número de Negócios', 'Volume Total Negociado',
  ];

  it('converte strike, prêmio e volatilidade de centavos e lê as colunas extras', () => {
    const linha = ['PETR4', 'PETRN104', null, 'E', '19/02/2027', 71, 10298, '+150,07', 14335, '07/12/2026', 3, 5903, 9030, 1, '17.709,00'];
    const [opcao] = lerOpcoesPlanilha([CABECALHO_NET, linha]).opcoes;
    expect(opcao.strike).toBeCloseTo(102.98, 2);
    expect(opcao.premio).toBeCloseTo(59.03, 2);
    expect(opcao.volImplicita).toBeCloseTo(0.903, 4);
    expect(opcao.distancia).toBeCloseTo(1.5007, 4);
    expect(opcao.precoAcao).toBeCloseTo(41.18, 2);
    expect(opcao.vencimento).toBe('19/02/2027');
    expect(opcao.diasVencimento).toBe(71);
    expect(opcao.premioPercentual).toBeCloseTo(1.4335, 4);
    expect(opcao.diasAtras).toBe(3);
    expect(opcao.volumeTotal).toBe(17709);
  });

  it('lê distância numérica em centésimos de percentual', () => {
    const linha = ['PETR4', 'PETRN114', null, 'E', '19/02/2027', 71, 848, -7941, 2, '23/09/2026', 78, 1, 9725, 1, 100];
    const [opcao] = lerOpcoesPlanilha([CABECALHO_NET, linha]).opcoes;
    expect(opcao.distancia).toBeCloseTo(-0.7941, 4);
  });
});
