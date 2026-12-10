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
      logourl: 'https://icons.brapi.dev/icons/PETR4.svg',
    },
  ],
};

describe('toQuote', () => {
  it('leva preço, variação, nome e logo do primeiro ativo da resposta', () => {
    expect(toQuote(RESPOSTA_PETR4)).toEqual({
      ticker: 'PETR4',
      nome: 'Petroleo Brasileiro SA Pfd',
      logo: 'https://icons.brapi.dev/icons/PETR4.svg',
      preco: 41.18,
      variacao: 0.59,
      variacaoPercentual: 1.45,
    });
  });

  it('usa o nome curto quando o nome longo não vem', () => {
    const resposta = { results: [{ symbol: 'VALE3', shortName: 'VALE3', regularMarketPrice: 60 }] };
    expect(toQuote(resposta)).toMatchObject({ nome: 'VALE3', logo: null, variacao: null, variacaoPercentual: null });
  });

  it('sem preço, avisa em vez de devolver valor inventado', () => {
    expect(() => toQuote({ results: [] })).toThrow('Sem cotação');
    expect(() => toQuote({ results: [{ symbol: 'XXXX3' }] })).toThrow('Sem cotação');
  });
});
