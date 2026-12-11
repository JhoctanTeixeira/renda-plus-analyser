import { describe, expect, it } from 'vitest';
import { aplicarCotacaoDoDia, type CotacaoDoDia } from './cotacaoDoDia';

// Barras do histórico à meia-noite UTC: sexta 11/12/2026 e quinta 10/12/2026
const SEXTA = Date.UTC(2026, 11, 11) / 1000;
const QUINTA = Date.UTC(2026, 11, 10) / 1000;
const historico = [
  { time: QUINTA, open: 40, high: 41, low: 39, close: 40.5 },
  { time: SEXTA, open: 40.6, high: 41.2, low: 40.1, close: 40.8 },
];
const cotacao = (extra: Partial<CotacaoDoDia> = {}): CotacaoDoDia => ({
  horarioUltimoNegocio: '2026-12-11T16:30:30.000Z',
  abertura: 40.62,
  maxima: 40.64,
  minima: 39.57,
  preco: 39.73,
  ...extra,
});

describe('aplicarCotacaoDoDia', () => {
  it('no mesmo pregão, atualiza o fechamento e os extremos e mantém a abertura e o horário da barra', () => {
    const [, ultima] = aplicarCotacaoDoDia(historico, cotacao());
    expect(ultima).toEqual({ time: SEXTA, open: 40.6, high: 41.2, low: 39.57, close: 39.73 });
  });

  it('com o pregão de hoje ausente no histórico, acrescenta a barra com a abertura, a máxima e a mínima do dia', () => {
    const segunda = Date.UTC(2026, 11, 14) / 1000;
    const [, , hoje] = aplicarCotacaoDoDia(historico, cotacao({ horarioUltimoNegocio: '2026-12-14T13:30:00.000Z' }));
    expect(hoje).toEqual({ time: segunda, open: 40.62, high: 40.64, low: 39.57, close: 39.73 });
  });

  it('sem abertura da cotação, a barra nova abre no preço atual', () => {
    const [, , hoje] = aplicarCotacaoDoDia(historico, cotacao({ horarioUltimoNegocio: '2026-12-14T13:30:00.000Z', abertura: null, maxima: null, minima: null }));
    expect(hoje).toEqual({ time: Date.UTC(2026, 11, 14) / 1000, open: 39.73, high: 39.73, low: 39.73, close: 39.73 });
  });

  it('cotação mais antiga que o histórico não altera as barras', () => {
    expect(aplicarCotacaoDoDia(historico, cotacao({ horarioUltimoNegocio: '2026-12-10T16:30:30.000Z' }))).toEqual(historico);
  });

  it('sem cotação, sem horário de negócio ou sem histórico, devolve as barras como estão', () => {
    expect(aplicarCotacaoDoDia(historico, null)).toBe(historico);
    expect(aplicarCotacaoDoDia(historico, cotacao({ horarioUltimoNegocio: null }))).toBe(historico);
    expect(aplicarCotacaoDoDia([], cotacao())).toEqual([]);
  });
});
