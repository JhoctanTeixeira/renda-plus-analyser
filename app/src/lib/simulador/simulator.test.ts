import { describe, expect, it } from 'vitest';
import { paramsPerna, simulatorParams, taxaDeJuros, TAXA_JUROS_REFERENCIA, type SavedLeg } from './simulator';
import { DATA_DO_CONTROLE, curveDefinitions } from './curvas';
import { effectiveStrike, strikeSugerido, strikesForAsset } from './strikes';
import { volatilidadeDoPremio } from './simulator';
import { bs } from '../financas/blackScholes';

// Posição de referência: PUT vendida, com a ação a R$ 40,59 e juros de 13,75% a.a.
const ESTADO: SavedLeg = { cv: 'venda', tipo: 'put', venc: '19/02/2027', strike: '37,98', qtd: '1000', entrada: '0,83', vol: '' };
const S = 40.59;
const R = 0.1375;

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
  it('usa a volatilidade digitada no lugar da implícita do prêmio', () => {
    const p = simulatorParams({ ...ESTADO, vol: '31,71' }, S, R);
    expect(p.vol).toBeCloseTo(0.3171, 4);
  });

  it('usa a volatilidade da planilha antes da implícita, e a digitada antes das duas', () => {
    expect(simulatorParams(ESTADO, S, R, 0.3).vol).toBe(0.3);
    expect(simulatorParams({ ...ESTADO, vol: '31' }, S, R, 0.3).vol).toBeCloseTo(0.31, 6);
  });

  it('usa a volatilidade implícita do prêmio quando o campo está vazio', () => {
    expect(simulatorParams(ESTADO, S, R).vol).toBe(paramsPerna(ESTADO, S, R).vol);
  });

  it('juros digitados valem; campo vazio usa a Selic de referência', () => {
    expect(taxaDeJuros('13,75')).toBeCloseTo(0.1375, 6);
    expect(taxaDeJuros('')).toBe(TAXA_JUROS_REFERENCIA);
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

describe('curveDefinitions: curvas da tabela nos modos de tempo e de volatilidade', () => {
  const P = {
    tipo: 'put' as const,
    S: 41.41,
    K: 37.48,
    r: 0.1375,
    venc: '19/02/2027',
    entrada: 0.75,
    diasAte: 46,
    qtd: 200,
    signed: -1,
    volImp: 0.32,
    vol: 0.32,
  };
  const CURVA = { ver: true, cor: '#0072B2', tipo: 'pl' as const, data: 'hoje', vol: '' };

  it('no modo de tempo, a linha com Data do controle usa a data escolhida', () => {
    const defs = curveDefinitions('tempo', P, [{ ...CURVA, data: DATA_DO_CONTROLE }], 20);
    expect(defs.map((d) => d.restante)).toEqual([20]);
    expect(defs[0].nome).toBe('Payoff · data do controle');
  });

  it('no modo de tempo, a linha "hoje" também segue o controle', () => {
    const defs = curveDefinitions('tempo', P, [{ ...CURVA, data: 'hoje' }], 20);
    expect(defs[0].restante).toBe(20);
    expect(defs[0].nome).toBe('Payoff · data do controle');
  });

  it('no modo de tempo, uma linha com data fixa não segue o controle', () => {
    const defs = curveDefinitions('tempo', P, [{ ...CURVA, data: '19/02/2027' }], 20);
    expect(defs[0].restante).not.toBe(20);
  });

  it('no modo de volatilidade, linha em branco segue a volatilidade escolhida; digitada fica fixa', () => {
    const defs = curveDefinitions(
      'vol',
      P,
      [
        { ...CURVA, vol: '' },
        { ...CURVA, vol: '25' },
      ],
      46,
      0.4,
    );
    expect(defs.map((d) => d.vol)).toEqual([0.4, 0.25]);
  });

  it('linhas ocultas não viram curvas', () => {
    expect(curveDefinitions('tempo', P, [{ ...CURVA, ver: false }], 20)).toEqual([]);
  });
});

describe('volatilidadeDoPremio: volatilidade implícita no preço de entrada', () => {
  const r = 0.1375;
  const P = { tipo: 'put' as const, S: 40.26, K: 37.48, r, venc: '19/02/2027', diasAte: 45 };

  it('com o último negócio, usa a ação do dia do negócio e os dias úteis desde ele', () => {
    const vol = volatilidadeDoPremio(P, 0.54, { precoAcao: 41.42, data: '10/12/2026' });
    // 46 dias úteis entre 10/12/2026 e 19/02/2027: o preço de Black-Scholes com essa volatilidade reproduz o prêmio
    expect(bs('put', 41.42, 37.48, 46 / 252, vol!, r).preco).toBeCloseTo(0.54, 3);
  });

  it('sem negócio, usa a ação de hoje e os dias até o vencimento', () => {
    const vol = volatilidadeDoPremio(P, 0.54, null);
    expect(bs('put', 40.26, 37.48, 45 / 252, vol!, r).preco).toBeCloseTo(0.54, 3);
  });

  it('com negócio sem preço da ação, cai para a ação de hoje', () => {
    expect(volatilidadeDoPremio(P, 0.54, { precoAcao: null, data: '10/12/2026' })).toBe(volatilidadeDoPremio(P, 0.54, null));
  });

  it('com a ação abaixo do preço do negócio, o simulado sobe acima do prêmio do negócio', () => {
    const vol = volatilidadeDoPremio(P, 0.54, { precoAcao: 41.42, data: '10/12/2026' });
    expect(bs('put', 40.26, 37.48, 45 / 252, vol!, r).preco).toBeGreaterThan(0.54);
  });
});
