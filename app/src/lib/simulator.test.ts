import { describe, expect, it } from 'vitest';
import { curveDefinitions, effectiveStrike, paramsPerna, simulatorParams, strikeSugerido, strikesForAsset, TAXA_JUROS_REFERENCIA, type SimulatorState, type SavedLeg } from './simulator';

const ESTADO: SimulatorState = {
  ativo: 'PETR4', cotacao: '40,59', juros: '13,75', lado: 'venda', tipo: 'put', venc: '19/02/2027',
  strike: 37.98, qtd: '1000', entrada: '0,83', vol: '',
};

describe('strikesForAsset', () => {
  it('mantém a lista da PETR4 quando não há opções importadas', () => {
    const lista = strikesForAsset('PETR4', 40);
    expect(lista[0]).toBe(32.23);
    expect(lista).toHaveLength(18);
  });

  it('com planilha importada, mostra só os strikes dela, sem repetição e em ordem', () => {
    const lista = strikesForAsset('PETR4', 40, [40.48, 37.98, 37.48, 37.98]);
    expect(lista).toEqual([37.48, 37.98, 40.48]);
  });
});

describe('simulatorParams', () => {
  it('usa a volatilidade digitada (ou importada) no lugar da implícita do prêmio', () => {
    const p = simulatorParams({ ...ESTADO, vol: '31,71' });
    expect(p.vol).toBeCloseTo(0.3171, 4);
    expect(p.volImp).not.toBeNull();
  });

  it('usa os juros digitados, e a Selic de referência quando o campo está vazio', () => {
    expect(simulatorParams(ESTADO).r).toBeCloseTo(0.1375, 6);
    expect(simulatorParams({ ...ESTADO, juros: '' }).r).toBe(TAXA_JUROS_REFERENCIA);
  });

  it('usa a volatilidade implícita do prêmio quando o campo está vazio', () => {
    const p = simulatorParams(ESTADO);
    expect(p.volImp).not.toBeNull();
    expect(p.vol).toBe(p.volImp);
  });
});

describe('strikeSugerido', () => {
  it('escolhe o strike mais próximo de R$ 2,00 abaixo da cotação', () => {
    expect(strikeSugerido([36.98, 38.98, 42.98], 40.96)).toBe(38.98);
  });

  it('com strikes de 0,25 em 0,25, o sugerido cai no strike mais próximo de cotação − 2', () => {
    const lista = [37.25, 37.5, 37.75, 38, 38.25, 38.5, 39, 40];
    expect(strikeSugerido(lista, 40.5)).toBe(38.5);
  });

  it('effectiveStrike mantém o strike escolhido quando ele está na lista', () => {
    expect(effectiveStrike([36.98, 38.98, 42.98], 42.98, 40.96)).toBe(42.98);
  });

  it('effectiveStrike usa o sugerido quando o strike escolhido não está na lista', () => {
    expect(effectiveStrike([36.98, 38.98, 42.98], 40, 40.96)).toBe(38.98);
  });
});

describe('paramsPerna: volatilidade da perna', () => {
  const PERNA: SavedLeg = { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '' };

  it('usa a volatilidade digitada na perna antes de qualquer outra', () => {
    expect(paramsPerna({ ...PERNA, vol: '30' }, 41.41, 0.1375, 0.5).vol).toBeCloseTo(0.3, 10);
  });

  it('usa a volatilidade da planilha quando a perna está em branco', () => {
    expect(paramsPerna(PERNA, 41.41, 0.1375, 0.32).vol).toBe(0.32);
  });
});

describe('curveDefinitions no modo de tempo', () => {
  const P = { tipo: 'put' as const, S: 41.41, K: 37.48, r: 0.1375, entrada: 0.75, diasAte: 46, qtd: 200, signed: -1, volImp: 0.32, vol: 0.32 };

  it('mostra a volatilidade escolhida e a atual no modo de volatilidade', () => {
    const defs = curveDefinitions('vol', P, [], P.diasAte, 0.4);
    expect(defs.map((d) => d.nome)).toEqual(['Volatilidade escolhida', 'Volatilidade atual']);
    expect(defs.map((d) => d.vol)).toEqual([0.4, 0.32]);
  });

  it('mostra a data escolhida e o vencimento, com os dias úteis da data escolhida', () => {
    const defs = curveDefinitions('tempo', P, [], 20);
    expect(defs.map((d) => d.nome)).toEqual(['Data escolhida', 'Vencimento']);
    expect(defs.map((d) => d.restante)).toEqual([20, 0]);
  });
});
