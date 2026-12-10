// Projeção de patrimônio (mesmas fórmulas da aba operacao). Operação em decimal ao mês; SELIC em decimal ao ano.
type Projection = {
  aporteInicial: number;
  aporteMensal: number;
  operacao: number;
  selic: number; // anual (ex.: 0,1375 para 13,75% a.a.)
  meses: number;
  extras: Record<number, number>;
};

type MonthProjection = { n: number; extra: number; B: number; C: number; D: number; E: number; F: number };

// B = saldo antes dos juros (aporte inicial no mês 1; saldo anterior + aporte mensal depois)
// C = B + juros da operação + juros da SELIC
// SELIC anual convertida para a taxa mensal equivalente (juros compostos)
const selicMensal = (selicAnual: number): number => Math.pow(1 + selicAnual, 1 / 12) - 1;

const simulate = (p: Projection): MonthProjection[] => {
  const meses: MonthProjection[] = [];
  const selic = selicMensal(p.selic);
  let anterior = 0;
  for (let n = 1; n <= p.meses; n++) {
    const extra = Number(p.extras[n]) || 0;
    const B = n === 1 ? p.aporteInicial + extra : anterior + p.aporteMensal + extra;
    const C = B * p.operacao + B * selic + B;
    meses.push({ n, extra, B, C, D: B * selic, E: B * p.operacao, F: C - B });
    anterior = C;
  }
  return meses;
};

const DEFAULT_PROJECTION: Projection = { aporteInicial: 0, aporteMensal: 0, operacao: 0, selic: 0, meses: 72, extras: {} };

export { simulate, selicMensal, DEFAULT_PROJECTION };
export type { Projection, MonthProjection };
