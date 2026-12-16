import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';
import type { OrigemPernaCompra, PernaCompraTrava } from '../../../../lib/simulador/trava';

export type TravaSimulatorProps = {
  // Cotação do ativo e taxa de juros
  parametros: Pick<PricingParams, 'S' | 'r'>;
  // Perna vendida: a própria posição do simulador
  venda: SavedLeg;
  // Perna comprada e de onde ela veio (digitada, importada, do modelo ou o exemplo inicial)
  compra: PernaCompraTrava;
  origemCompra: OrigemPernaCompra;
  onCompra: (compra: PernaCompraTrava) => void;
};
