import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';

export type BasketSimulatorProps = {
  p: PricingParams;
  pernas: SavedLeg[];
  onPernas: (pernas: SavedLeg[]) => void;
  // Remove a opção pelo índice e também a volatilidade dela nas curvas
  onRemoverPerna: (indice: number) => void;
};
