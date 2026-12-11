import { describe, expect, it } from 'vitest';
import { toQuote } from './quote';

const RESPOSTA_PETR4 = {
  results: [
    {
      symbol: 'PETR4',
      shortName: 'PETR4',
      longName: 'Petroleo Brasileiro SA Pfd',
      regularMarketPrice: 41.18,
      regularMarketChange: 0.59,
      regularMarketChangePercent: 1.45,
      regularMarketTime: '2026-12-11T16:30:30.000Z',
      logourl: 'https://icons.brapi.dev/icons/PETR4.svg',
    },
  ],
};

// Formato real da brapi: os campos da cotação ficam dentro de "data"
const RESPOSTA_REAL_PETR4 = {
  results: [
    {
      requestedSymbol: 'PETR4',
      symbol: 'PETR4',
      changed: false,
      data: {
        shortName: 'PETR4',
        longName: 'Petroleo Brasileiro SA Pfd',
        currency: 'BRL',
        regularMarketPrice: 41.18,
        regularMarketChange: 0.59,
        regularMarketChangePercent: 1.45,
        regularMarketTime: '2026-12-11T16:30:30.000Z',
        logourl: 'https://icons.brapi.dev/icons/PETR4.svg',
      },
    },
  ],
};

describe('toQuote', () => {
  it('lê os campos de dentro de "data", como a brapi devolve', () => {
    expect(toQuote(RESPOSTA_REAL_PETR4)).toEqual({
      ticker: 'PETR4',
      nome: 'Petroleo Brasileiro SA Pfd',
      logo: 'https://icons.brapi.dev/icons/PETR4.svg',
      preco: 41.18,
      variacao: 0.59,
      variacaoPercentual: 1.45,
      horarioUltimoNegocio: '2026-12-11T16:30:30.000Z',
      abertura: null,
      maxima: null,
      minima: null,
      minima52: null,
      maxima52: null,
      volume: null,
    });
  });

  it('leva preço, variação, nome e logo do primeiro ativo da resposta', () => {
    expect(toQuote(RESPOSTA_PETR4)).toEqual({
      ticker: 'PETR4',
      nome: 'Petroleo Brasileiro SA Pfd',
      logo: 'https://icons.brapi.dev/icons/PETR4.svg',
      preco: 41.18,
      variacao: 0.59,
      variacaoPercentual: 1.45,
      horarioUltimoNegocio: '2026-12-11T16:30:30.000Z',
      abertura: null,
      maxima: null,
      minima: null,
      minima52: null,
      maxima52: null,
      volume: null,
    });
  });

  it('lê o volume do dia de regularMarketVolume', () => {
    const resposta = { results: [{ symbol: 'PETR4', data: { regularMarketPrice: 41.18, regularMarketVolume: 45123456 } }] };
    expect(toQuote(resposta)).toMatchObject({ volume: 45123456 });
  });

  it('usa o nome curto quando o nome longo não vem', () => {
    const resposta = { results: [{ symbol: 'VALE3', shortName: 'VALE3', regularMarketPrice: 60 }] };
    expect(toQuote(resposta)).toMatchObject({ nome: 'VALE3', logo: null, variacao: null, variacaoPercentual: null });
  });

  it('sem preço, avisa em vez de devolver valor inventado', () => {
    expect(() => toQuote({ results: [] })).toThrow('Sem cotação');
    expect(() => toQuote({ results: [{ symbol: 'XXXX3' }] })).toThrow('Sem cotação');
    expect(() => toQuote({ results: [{ symbol: 'XXXX3', data: {} }] })).toThrow('Sem cotação');
  });
});
