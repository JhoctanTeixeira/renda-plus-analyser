import { describe, expect, it } from 'vitest';
import { cenariosDeVolatilidade, cenariosDoAtivo } from './cenarios';

const P = { tipo: 'put' as const, S: 40, K: 37.48, r: 0.1375, venc: '19/02/2027', entrada: 0.75, diasAte: 46, qtd: 200, signed: -1, volImp: 0.32, vol: 0.32 };

describe('cenários da posição', () => {
  it('cria quatro cenários de preço, cada um com o preço da ação daquele cenário', () => {
    const linhas = cenariosDoAtivo(P);
    expect(linhas.map((l) => l.chave)).toEqual([-0.1, -0.05, 0.05, 0.1]);
    expect(linhas[0].S).toBeCloseTo(36, 6);
    expect(linhas.every((l) => l.vol === P.vol)).toBe(true);
  });

  it('cria dois cenários de volatilidade, 5 pontos acima e abaixo, com o preço atual', () => {
    const linhas = cenariosDeVolatilidade(P);
    expect(linhas[0].vol).toBeCloseTo(0.27, 10);
    expect(linhas[1].vol).toBeCloseTo(0.37, 10);
    expect(linhas.every((l) => l.S === P.S)).toBe(true);
  });

  it('PUT vendida com ação acima do strike no vencimento: resultado é o prêmio (0,75 × 200 = R$ 150)', () => {
    const linhas = cenariosDoAtivo({ ...P, S: 50 });
    expect(linhas.every((l) => Math.abs(l.plVencimento - 150) < 1e-6)).toBe(true);
  });
});
