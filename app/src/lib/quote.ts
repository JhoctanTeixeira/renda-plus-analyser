type HistoryPoint = { date: number; close: number };

type QuoteSummary = { last: number; changePercent: number | null };

// Último fechamento e variação percentual em relação ao fechamento anterior.
// A variação é null quando o histórico tem só um pregão.
const summarizeQuote = (points: HistoryPoint[]): QuoteSummary => {
  if (points.length === 0) throw new Error('Sem cotações para este ativo.');
  const sorted = points.slice().sort((a, b) => a.date - b.date);
  const last = sorted[sorted.length - 1].close;
  const previous = sorted.length > 1 ? sorted[sorted.length - 2].close : null;
  const changePercent = previous ? (last / previous - 1) * 100 : null;
  return { last, changePercent };
};

export { summarizeQuote };
export type { HistoryPoint, QuoteSummary };
