import { describe, expect, it } from 'vitest';
import { cenariosDePrecoEVolatilidade, cenariosDoAtivo, curvasDePrecoEVolatilidade } from './cenarios';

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

describe('cenários da posição', () => {
  it('cria quatro cenários de preço, cada um com o preço da ação daquele cenário', () => {
    const linhas = cenariosDoAtivo(P);
    expect(linhas.map((l) => l.chave)).toEqual([-0.1, -0.05, 0.05, 0.1]);
    expect(linhas[0].S).toBeCloseTo(36, 6);
    expect(linhas.every((l) => l.vol === P.vol)).toBe(true);
  });

  it('combina cada variação do preço com 5 pontos abaixo e acima da volatilidade', () => {
    const linhas = cenariosDePrecoEVolatilidade(P);
    expect(linhas).toHaveLength(8);
    expect(linhas[0].S).toBeCloseTo(36, 6);
    expect(linhas[0].vol).toBeCloseTo(0.27, 10);
    expect(linhas[1].S).toBeCloseTo(36, 6);
    expect(linhas[1].vol).toBeCloseTo(0.37, 10);
    expect(linhas[2].S).toBeCloseTo(38, 6);
    expect(new Set(linhas.map((l) => l.chave)).size).toBe(8);
  });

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
    const linhas = cenariosDoAtivo({ ...P, S: 50 });
    expect(linhas.every((l) => Math.abs(l.plVencimento - 150) < 1e-6)).toBe(true);
  });
});
