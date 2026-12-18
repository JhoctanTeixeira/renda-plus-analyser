import { describe, expect, it } from 'vitest';
import { custoEfetivoDaPut, distanciaDoStrike, precoTeto, precoTetoGordon, precoTetoGraham } from './precoTeto';

describe('precoTeto', () => {
  it('usa o exemplo do resumo: soma de R$ 3,92 em 5 anos e meta de 6% dão teto de R$ 13,07', () => {
    expect(precoTeto(3.92, 0.06)?.toFixed(2)).toBe('13.07');
  });

  it('é nulo com soma negativa, meta zero ou valores não numéricos', () => {
    expect(precoTeto(-1, 0.06)).toBeNull();
    expect(precoTeto(3.92, 0)).toBeNull();
    expect(precoTeto(NaN, 0.06)).toBeNull();
  });
});

describe('distanciaDoStrike', () => {
  // O resumo dizia −8,18%; com teto de R$ 13,07 o cálculo dá −8,19% (o teto exato, 13,0667, dá −8,16%)
  it('strike de R$ 12,00 fica 8,19% abaixo do teto de R$ 13,07', () => {
    expect(distanciaDoStrike(12, 13.07)?.toFixed(4)).toBe('-0.0819');
  });

  it('é positiva quando o strike está acima do teto', () => {
    expect(distanciaDoStrike(14, 13.07)).toBeGreaterThan(0);
  });

  it('é nula sem teto válido', () => {
    expect(distanciaDoStrike(12, 0)).toBeNull();
    expect(distanciaDoStrike(NaN, 13.07)).toBeNull();
  });
});

describe('precoTetoGordon', () => {
  it('D1 = D0 × (1 + g) dividido por (r − g): D0 de R$ 1,00, r de 12% e g de 4% dão D1 de R$ 1,04 e teto de R$ 13,00', () => {
    expect(precoTetoGordon(1, 0.12, 0.04)).toBeCloseTo(13, 6);
  });

  it('não calcula quando a taxa não é maior que o crescimento', () => {
    expect(precoTetoGordon(1, 0.04, 0.04)).toBeNull();
    expect(precoTetoGordon(1, 0.03, 0.04)).toBeNull();
  });
});

describe('custoEfetivoDaPut', () => {
  it('é o strike menos o prêmio recebido', () => {
    expect(custoEfetivoDaPut(12, 0.5)).toBe(11.5);
  });

  it('é nulo sem valores numéricos', () => {
    expect(custoEfetivoDaPut(12, NaN)).toBeNull();
  });
});

describe('precoTetoGraham', () => {
  it('é a raiz de 22,5 × LPA × VPA: LPA de R$ 2,00 e VPA de R$ 10,00 dão R$ 21,21', () => {
    expect(precoTetoGraham(2, 10)).toBeCloseTo(Math.sqrt(450), 6);
  });

  it('é nulo sem LPA ou VPA positivos', () => {
    expect(precoTetoGraham(-1, 10)).toBeNull();
    expect(precoTetoGraham(2, 0)).toBeNull();
    expect(precoTetoGraham(NaN, 10)).toBeNull();
  });
});
