import { describe, expect, it } from 'vitest';
import { analisesDaResposta, podeConsultarOpcoesSemToken } from './opcoesAnalytics';

describe('podeConsultarOpcoesSemToken', () => {
  it('aceita só o PETR4, sem diferença de maiúsculas e espaços', () => {
    expect(podeConsultarOpcoesSemToken(' petr4 ')).toBe(true);
    expect(podeConsultarOpcoesSemToken('VALE3')).toBe(false);
  });
});

describe('analisesDaResposta', () => {
  it('converte um snapshot e mantém nulo quando a brapi não calcula', () => {
    const resposta = {
      analytics: [
        {
          symbol: 'PETRX550',
          side: 'put' as const,
          strike: 5.5,
          expirationDate: '2026-12-18',
          impliedVolatility: 0.32,
          delta: -0.1,
          gamma: 0.2,
          theta: -1.5,
          vega: 0.01,
          nullReason: null,
        },
        {
          symbol: 'PETRX600',
          side: 'call' as const,
          strike: 6,
          expirationDate: '2026-12-18',
          impliedVolatility: null,
          delta: null,
          gamma: null,
          theta: null,
          vega: null,
          nullReason: 'no_trades',
        },
      ],
    };
    expect(analisesDaResposta(resposta)).toEqual([
      {
        simbolo: 'PETRX550',
        lado: 'put',
        strike: 5.5,
        vencimento: '2026-12-18',
        volatilidadeImplicita: 0.32,
        delta: -0.1,
        gama: 0.2,
        tetaAno: -1.5,
        vega: 0.01,
        motivoNulo: null,
      },
      {
        simbolo: 'PETRX600',
        lado: 'call',
        strike: 6,
        vencimento: '2026-12-18',
        volatilidadeImplicita: null,
        delta: null,
        gama: null,
        tetaAno: null,
        vega: null,
        motivoNulo: 'no_trades',
      },
    ]);
  });

  it('resposta sem lista devolve lista vazia', () => {
    expect(analisesDaResposta({})).toEqual([]);
  });
});
