import type { CotacaoOpcao } from '../../../../lib/simulador/cotacaoOpcao';
import type { PricingParams, SimulatorState } from '../../../../lib/simulador/simulator';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';

export type PositionSimulatorProps = {
  estado: SimulatorState;
  onChange: (parcial: Partial<SimulatorState>) => void;
  p: PricingParams | null;
  cotacao: CotacaoOpcao | null;
  lista: number[];
  // Strikes oferecidos na escolha, já filtrados por tipo e vencimento
  strikes: number[];
  opcaoSelecionada: OpcaoImportada | null;
  status: string;
};
