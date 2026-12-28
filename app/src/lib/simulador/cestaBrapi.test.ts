import { describe, expect, it } from 'vitest';
import type { SavedLeg } from './simulator';
import { ajustarStrikeNaBrapi, serieDoStrike } from './cestaBrapi';

const perna = (strike: string): SavedLeg => ({ cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike, entrada: '1', vol: '' });
const series = [
  { strike: 37.44, simbolo: 'PETRN413' },
  { strike: 38.94, simbolo: 'PETRN43' },
  { strike: 39.19, simbolo: 'PETRN431' },
];

describe('serieDoStrike', () => {
  it('acha a série do strike negociado', () => {
    expect(serieDoStrike(series, 38.94)?.simbolo).toBe('PETRN43');
  });
  it('strike sem série devolve nulo', () => {
    expect(serieDoStrike(series, 37.48)).toBeNull();
  });
});

describe('ajustarStrikeNaBrapi', () => {
  it('mantém o strike que a brapi negocia', () => {
    expect(ajustarStrikeNaBrapi(perna('37,44'), series, 41.04).strike).toBe('37,44');
  });
  it('troca strike fora da lista pelo mais próximo de R$ 2 abaixo da cotação (41,04 → 39,04 → 38,94)', () => {
    expect(ajustarStrikeNaBrapi(perna('37,48'), series, 41.04).strike).toBe('38,94');
  });
  it('sem lista da brapi, a perna não muda', () => {
    expect(ajustarStrikeNaBrapi(perna('37,48'), undefined, 41.04).strike).toBe('37,48');
  });
  it('sem cotação, a perna não muda', () => {
    expect(ajustarStrikeNaBrapi(perna('37,48'), series, 0).strike).toBe('37,48');
  });
});
