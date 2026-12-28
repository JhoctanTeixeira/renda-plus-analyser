import { formatNumber, parseBR } from '../formatacao/numbers';
import type { SerieDaBrapi } from '../mercado/opcoesCadeia';
import { strikeSugerido } from './strikes';
import type { SavedLeg } from './simulator';

// Série da brapi no strike da perna, ou null quando a brapi não negocia esse strike
const serieDoStrike = (series: SerieDaBrapi[], strike: number): SerieDaBrapi | null =>
  series.find((s) => Math.abs(s.strike - strike) < 0.005) ?? null;

// Perna com strike fora da lista da brapi recebe o sugerido (cotação menos R$ 2). Sem lista ou sem cotação, a perna não muda
const ajustarStrikeNaBrapi = (g: SavedLeg, series: SerieDaBrapi[] | undefined, S: number): SavedLeg => {
  if (!series || series.length === 0 || S <= 0) return g;
  if (serieDoStrike(series, parseBR(String(g.strike)))) return g;
  return {
    ...g,
    strike: formatNumber(
      strikeSugerido(
        series.map((s) => s.strike),
        S,
      ),
      2,
    ),
  };
};

export { serieDoStrike, ajustarStrikeNaBrapi };
