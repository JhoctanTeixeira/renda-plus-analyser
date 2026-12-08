// Projeção de patrimônio (mesmas fórmulas da aba operacao). Taxas em decimal ao mês.
type Projecao = {
  aporteInicial: number;
  aporteMensal: number;
  operacao: number;
  selic: number;
  meses: number;
  extras: Record<number, number>;
};

type MesProjecao = { n: number; extra: number; B: number; C: number; D: number; E: number; F: number };

// B = saldo antes dos juros (aporte inicial no mês 1; saldo anterior + aporte mensal depois)
// C = B + juros da operação + juros da SELIC
const simular = (p: Projecao): MesProjecao[] => {
  const meses: MesProjecao[] = [];
  let anterior = 0;
  for (let n = 1; n <= p.meses; n++) {
    const extra = Number(p.extras[n]) || 0;
    const B = n === 1 ? p.aporteInicial + extra : anterior + p.aporteMensal + extra;
    const C = B * p.operacao + B * p.selic + B;
    meses.push({ n, extra, B, C, D: B * p.selic, E: B * p.operacao, F: C - B });
    anterior = C;
  }
  return meses;
};

const PROJECAO_PADRAO: Projecao = { aporteInicial: 0, aporteMensal: 0, operacao: 0, selic: 0, meses: 72, extras: {} };

export { simular, PROJECAO_PADRAO };
export type { Projecao, MesProjecao };
