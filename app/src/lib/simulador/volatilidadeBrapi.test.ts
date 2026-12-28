import { describe, expect, it } from 'vitest';
import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import { paraDataIso, simboloDaBrapi, volDaBrapi } from './volatilidadeBrapi';
import type { SavedLeg } from './simulator';

const perna = (tipo: 'put' | 'call', strike: string, venc = '19/02/2027'): SavedLeg => ({
  cv: 'venda',
  qtd: '1',
  tipo,
  venc,
  strike,
  entrada: '1',
  vol: '',
});

const serie = (
  lado: 'put' | 'call',
  strike: number | null,
  vencimento: string,
  volatilidadeImplicita: number | null,
  simbolo = 'X',
): AnaliseDaSerie => ({
  simbolo,
  lado,
  strike,
  vencimento,
  volatilidadeImplicita,
  delta: null,
  gama: null,
  tetaAno: null,
  vega: null,
  motivoNulo: null,
});

describe('paraDataIso', () => {
  it('converte dd/mm/aaaa para AAAA-MM-DD', () => {
    expect(paraDataIso('19/02/2027')).toBe('2027-02-19');
  });
});

describe('volDaBrapi', () => {
  const analises = [serie('put', 37.48, '2027-02-19', 0.31), serie('call', 37.48, '2027-02-19', 0.28)];

  it('acha a série pelo tipo, strike e vencimento', () => {
    expect(volDaBrapi(perna('put', '37,48'), analises)).toBe(0.31);
  });

  it('não confunde put com call de mesmo strike', () => {
    expect(volDaBrapi(perna('call', '37,48'), analises)).toBe(0.28);
  });

  it('não casa outro vencimento', () => {
    expect(volDaBrapi(perna('put', '37,48', '19/03/2027'), analises)).toBeNull();
  });

  it('volatilidade nula da brapi não vira zero', () => {
    expect(volDaBrapi(perna('put', '37,48'), [serie('put', 37.48, '2027-02-19', null)])).toBeNull();
  });

  it('sem análises devolve nulo', () => {
    expect(volDaBrapi(perna('put', '37,48'), [])).toBeNull();
  });
});

describe('simboloDaBrapi', () => {
  it('devolve o ticker da série do mesmo tipo, vencimento e strike', () => {
    const analises = [serie('put', 37.44, '2027-02-19', 0.31, 'PETRN413')];
    expect(simboloDaBrapi(perna('put', '37,44'), analises)).toBe('PETRN413');
  });

  it('sem série no strike escolhido devolve nulo', () => {
    expect(simboloDaBrapi(perna('put', '37,48'), [serie('put', 37.44, '2027-02-19', 0.31, 'PETRN413')])).toBeNull();
  });
});
