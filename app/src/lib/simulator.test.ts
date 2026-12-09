import { describe, expect, it } from 'vitest';
import { simulatorParams, strikesForAsset, TAXA_JUROS_REFERENCIA, type SimulatorState } from './simulator';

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

  it('inclui os strikes importados, sem repetição e em ordem', () => {
    const lista = strikesForAsset('PETR4', 40, [40.48, 37.98, 37.48]);
    expect(lista).toContain(40.48);
    expect(lista).toContain(37.98);
    expect(new Set(lista).size).toBe(lista.length);
    expect(lista).toEqual([...lista].sort((a, b) => a - b));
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
