// Anos de dividendos somados no cálculo do preço teto
export const ANOS_DE_DIVIDENDOS = 5;

// Preço teto: média anual dos dividendos por ação dividida pela meta de dividend yield (ex.: 0,06 para 6%)
export const precoTeto = (somaDividendos: number, metaDy: number, anos: number = ANOS_DE_DIVIDENDOS): number | null => {
  if (!Number.isFinite(somaDividendos) || somaDividendos < 0) return null;
  if (!Number.isFinite(metaDy) || metaDy <= 0) return null;
  return somaDividendos / anos / metaDy;
};

// Distância do strike ao teto, em fração: negativa quando o strike fica abaixo do teto
export const distanciaDoStrike = (strike: number, teto: number): number | null => {
  if (!Number.isFinite(strike) || !Number.isFinite(teto) || teto <= 0) return null;
  return (strike - teto) / teto;
};

// Método Gordon: D1 = D0 × (1 + g) e teto = D1 ÷ (r − g). Sem cálculo quando a taxa não supera o crescimento.
export const precoTetoGordon = (dividendoAtual: number, taxaRetorno: number, crescimento: number): number | null => {
  if (![dividendoAtual, taxaRetorno, crescimento].every(Number.isFinite)) return null;
  if (dividendoAtual < 0 || taxaRetorno <= crescimento) return null;
  return (dividendoAtual * (1 + crescimento)) / (taxaRetorno - crescimento);
};

// Custo efetivo de uma PUT vendida: o strike menos o prêmio recebido (quanto a ação custa, se for exercida)
export const custoEfetivoDaPut = (strike: number, premio: number): number | null => {
  if (!Number.isFinite(strike) || !Number.isFinite(premio)) return null;
  return strike - premio;
};

// Número de Graham: raiz de 22,5 × lucro por ação (LPA) × valor patrimonial por ação (VPA). Só existe com LPA e VPA positivos.
export const precoTetoGraham = (lpa: number, vpa: number): number | null => {
  if (!Number.isFinite(lpa) || !Number.isFinite(vpa)) return null;
  if (lpa <= 0 || vpa <= 0) return null;
  return Math.sqrt(22.5 * lpa * vpa);
};
