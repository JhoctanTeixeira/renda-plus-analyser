import { describe, expect, it } from 'vitest';
import { summarizeQuote } from './quote';

describe('summarizeQuote', () => {
  it('usa o pregão mais recente, mesmo que o histórico venha fora de ordem', () => {
    const { last, changePercent } = summarizeQuote([
      { date: 2, close: 11 },
      { date: 1, close: 10 },
    ]);
    expect(last).toBe(11);
    expect(changePercent).toBeCloseTo(10, 6);
  });

  it('com um só pregão, não há variação', () => {
    expect(summarizeQuote([{ date: 1, close: 10 }])).toEqual({ last: 10, changePercent: null });
  });

  it('sem histórico, avisa em vez de devolver valor inventado', () => {
    expect(() => summarizeQuote([])).toThrow('Sem cotações');
  });
});
