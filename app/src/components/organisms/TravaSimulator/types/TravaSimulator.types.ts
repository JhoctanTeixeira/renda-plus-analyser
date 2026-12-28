import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';
import type { OrigemPernaCompra, PernaCompraTrava } from '../../../../lib/simulador/trava';
import type { AnaliseDaSerie } from '../../../../lib/mercado/opcoesAnalytics';

export type TravaSimulatorProps = {
  // Cotação do ativo e taxa de juros
  parametros: Pick<PricingParams, 'S' | 'r'>;
  // Análises da brapi (volatilidade implícita) das séries da trava; vazio quando não há
  analises: AnaliseDaSerie[];
  // Perna vendida: a primeira opção da cesta
  venda: SavedLeg;
  // Perna comprada e de onde ela veio (digitada, importada, do modelo ou o exemplo inicial)
  compra: PernaCompraTrava;
  origemCompra: OrigemPernaCompra;
  onCompra: (compra: PernaCompraTrava) => void;
};
