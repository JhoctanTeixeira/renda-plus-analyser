import type { CotacaoOpcao } from '../../../../lib/simulador/cotacaoOpcao';
import type { PricingParams, SimulatorState } from '../../../../lib/simulador/simulator';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';

export type PositionSimulatorProps = {
  estado: SimulatorState;
  onChange: (parcial: Partial<SimulatorState>) => void;
  p: PricingParams | null;
  cotacao: CotacaoOpcao | null;
  temEntrada: boolean;
  lista: number[];
  // Strikes oferecidos na escolha, já filtrados por tipo e vencimento
  strikes: number[];
  opcaoSelecionada: OpcaoImportada | null;
  status: string;
  // Horário do último negócio do ativo, já em Brasília (ex.: 18:00:00)
  horarioDoAtivo: string | null;
};

// Textos de ajuda da tela
export const AJUDA_CENARIO = {
  variacaoAtivo: 'Variação simulada do preço do ativo em relação à cotação atual. Entre parênteses, o preço do ativo nesse cenário.',
  volatilidade: 'Variação simulada da volatilidade, em pontos percentuais. Entre parênteses, a volatilidade nesse cenário.',
};
