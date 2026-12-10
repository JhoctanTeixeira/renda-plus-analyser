import { describe, expect, it } from 'vitest';
import { gradeDaSuperficie } from './superficie';
import { position } from '../financas/position';
import { positionParams, simulatorParams, type SimulatorState } from './simulator';

describe('superfície 3D', () => {
  const ESTADO: SimulatorState = {
    ativo: 'PETR4', cotacao: '35,00', juros: '13,75', lado: 'venda', tipo: 'put', venc: '19/02/2027',
    strike: 36, qtd: '1000', entrada: '1,20', vol: '30',
  };
  const p = simulatorParams(ESTADO);

  it('monta 41 preços entre 60% e 140% da cotação e 31 dias', () => {
    const g = gradeDaSuperficie(p, 0.3);
    expect(g.precos).toHaveLength(41);
    expect(g.dias).toHaveLength(31);
    expect(g.precos[0]).toBeCloseTo(p.S * 0.6, 2);
    expect(g.precos[40]).toBeCloseTo(p.S * 1.4, 2);
  });

  it('o resultado de cada ponto é o da posição naquele preço e dia', () => {
    const g = gradeDaSuperficie(p, 0.3);
    const esperado = position(positionParams(p), g.precos[10], 0.3, g.dias[5]).pl;
    expect(g.z[5][10]).toBeCloseTo(esperado, 6);
  });
});
