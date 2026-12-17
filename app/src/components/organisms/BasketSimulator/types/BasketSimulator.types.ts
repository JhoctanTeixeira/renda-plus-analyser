import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';

export type BasketSimulatorProps = {
  p: PricingParams;
  pernas: SavedLeg[];
  onPernas: (pernas: SavedLeg[]) => void;
  // Remove a opção pelo índice e também a volatilidade dela nas curvas
  onRemoverPerna: (indice: number) => void;
};

// Números alinhados à direita e sem quebra de linha, como nas demais tabelas
export const ESTILO_NUMERICO = { textAlign: 'end', whiteSpace: 'nowrap' } as const;

// Valor que não existe (ex.: último negócio de uma opção digitada à mão)
export const TRACO_SEM_VALOR = '—';
