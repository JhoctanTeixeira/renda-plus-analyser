import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';

export type BasketSimulatorProps = {
  p: PricingParams;
  pernas: SavedLeg[];
  onPernas: (pernas: SavedLeg[]) => void;
};
