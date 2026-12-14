import { describe, expect, it } from 'vitest';
import { position } from './position';
import { positionParams } from '../simulador/simulator';
import { curvasDePrecoEVolatilidade } from './cenarios';

const P = {
  tipo: 'put' as const,
  S: 40,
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

describe('curvas do gráfico preço × volatilidade', () => {
  it('gráfico preço × volatilidade: três curvas no vencimento e uma hoje, cada uma do preço mínimo ao máximo', () => {
    const curvas = curvasDePrecoEVolatilidade(P, 10);
    expect(curvas).toHaveLength(4);
    expect(curvas.map((c) => c.nome)).toEqual([
      'No vencimento, vol. -5 p.p.',
      'No vencimento, vol. atual',
      'No vencimento, vol. +5 p.p.',
      'Hoje, vol. atual',
    ]);
    expect(curvas[0].pontos).toHaveLength(11);
    expect(curvas[0].pontos[0].S).toBeCloseTo(P.S * 0.6, 6);
    expect(curvas[0].pontos[10].S).toBeCloseTo(P.S * 1.4, 6);
  });

  it('PUT vendida com ação acima do strike no vencimento: resultado é o prêmio (0,75 × 200 = R$ 150)', () => {
    const pl = position(positionParams({ ...P, S: 50 }), 45, P.vol, 0).pl;
    expect(Math.abs(pl - 150)).toBeLessThan(1e-6);
  });
});
