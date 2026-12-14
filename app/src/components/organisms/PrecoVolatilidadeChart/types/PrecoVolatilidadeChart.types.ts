import type { PricingParams } from '../../../../lib/simulador/simulator';

export type PrecoVolatilidadeChartProps = {
  p: PricingParams;
  // Com preço de entrada, a tabela de cenários aparece abaixo do gráfico
  temEntrada: boolean;
};

// Textos de ajuda da tabela preço × volatilidade
export const AJUDA_PRECO_VOLATILIDADE =
  'Cada linha combina uma variação do preço do ativo com uma variação da volatilidade, em pontos percentuais. Entre parênteses, o preço do ativo nesse cenário.';
