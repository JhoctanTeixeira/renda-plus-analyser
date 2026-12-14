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
  // A tabela de preço × volatilidade só aparece na visão 2D, junto das curvas de volatilidade
  mostrarPrecoEVolatilidade: boolean;
};

// Textos de ajuda da tela
export const AJUDA_CENARIO = {
  variacaoAtivo: 'Variação simulada do preço do ativo em relação à cotação atual. Entre parênteses, o preço do ativo nesse cenário.',
  precoEVolatilidade:
    'Cada linha combina uma variação do preço do ativo com uma variação da volatilidade, em pontos percentuais. Entre parênteses, o preço do ativo nesse cenário.',
};
