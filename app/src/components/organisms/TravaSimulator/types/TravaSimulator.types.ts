import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';

export type TravaSimulatorProps = {
  // Cotação do ativo e taxa de juros: a trava não depende da quantidade da posição
  parametros: Pick<PricingParams, 'S' | 'r'>;
  // Duas pernas fixas: [venda, compra]
  pernas: SavedLeg[];
  onPernas: (pernas: SavedLeg[]) => void;
};
