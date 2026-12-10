import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { cotacaoDaOpcao } from './cotacaoOpcao';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';
import { simulatorParams, type SimulatorState } from './simulator';

// PUT vendida da PETRN389 com os números da planilha e juros de referência de 13,75% a.a. (mesma base da corretora)
const ESTADO: SimulatorState = {
  ativo: 'PETR4', cotacao: '40,59', juros: '13,75', lado: 'venda', tipo: 'put', venc: '19/02/2027',
  strike: 37.73, qtd: '200', entrada: '0,65', vol: '31,71',
};

const OPCAO: OpcaoImportada = {
  ticker: 'PETRN389', tipo: 'put', mes: 2, strike: 37.73, situacao: 'OTM', premio: 0.65, volImplicita: 0.3171,
  negocios: 1, precoAcao: 40.59, dataUltimoNegocio: '07/12/2026',
};

describe('cotacaoDaOpcao', () => {
  // Os dias úteis até o vencimento saem de "hoje": fixamos o dia em que os valores esperados foram calculados
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 12));
  });
  afterAll(() => vi.useRealTimers());

  const linha = () => cotacaoDaOpcao(simulatorParams(ESTADO), OPCAO);

  it('arredonda o preço simulado para centavos, como a corretora (0,73)', () => {
    expect(linha().linha.precoSimulado).toBe(0.73);
    expect(linha().totalSimulado).toBeCloseTo(146, 2);
  });

  it('traz o último negócio da planilha e a volatilidade que ele implica', () => {
    const { linha: l } = linha();
    expect(l.codigo).toBe('PETRN389');
    expect(l.premioUltimo).toBe(0.65);
    expect(l.dataUltimo).toBe('07/12/2026');
    expect(l.volUltimo).toBeGreaterThan(0.29);
    expect(l.volUltimo).toBeLessThan(0.32);
    expect(l.volUsada).toBeCloseTo(0.3171, 4);
  });

  it('mostra as gregas da venda com o sinal da corretora (delta, theta e vega positivos ou negativos conforme o lado)', () => {
    const { linha: l } = linha();
    expect(l.delta).toBeCloseTo(0.215, 3);
    expect(l.gama).toBeCloseTo(-0.0526, 3);
    expect(l.tetaDia).toBeCloseTo(0.0121, 3);
    expect(l.vega).toBeCloseTo(-5.12, 1);
    expect(l.tetaPct).toBeCloseTo(1.66, 1);
  });

  it('traz a situação ITM, ATM ou OTM da planilha', () => {
    expect(linha().linha.situacao).toBe('OTM');
  });

  it('sem opção da planilha, deixa o último negócio em branco', () => {
    const { linha: l } = cotacaoDaOpcao(simulatorParams(ESTADO), null);
    expect(l.codigo).toBe('—');
    expect(l.situacao).toBeNull();
    expect(l.premioUltimo).toBeNull();
    expect(l.volUltimo).toBeNull();
    expect(l.dataUltimo).toBeNull();
  });
});
