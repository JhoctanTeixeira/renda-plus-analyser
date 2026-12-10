import type { CotacaoOpcao } from '../../../../lib/simulador/cotacaoOpcao';
import type { PricingParams, SimulatorState } from '../../../../lib/simulador/simulator';

export type PositionSimulatorProps = {
  estado: SimulatorState;
  onChange: (parcial: Partial<SimulatorState>) => void;
  p: PricingParams | null;
  cotacao: CotacaoOpcao | null;
  temEntrada: boolean;
  lista: number[];
  status: string;
};

// Textos de ajuda da tela
export const AJUDA_CENARIO = {
  variacaoAtivo: 'Variação simulada do preço do ativo em relação à cotação atual. Entre parênteses, o preço do ativo nesse cenário.',
  volatilidade: 'Variação simulada da volatilidade, em pontos percentuais. Entre parênteses, a volatilidade nesse cenário.',
};
