import { useMemo } from 'react';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { CURVE_COLORS } from '../../../lib/simulador/curvas';
import { curvasDePrecoEVolatilidade } from '../../../lib/financas/cenarios';
import type { PrecoVolatilidadeChartProps } from './types/PrecoVolatilidadeChart.types';

// Visão exclusiva do gráfico preço × volatilidade: o resultado da posição em função do preço da ação, com a volatilidade mudando entre as curvas
const PrecoVolatilidadeChart = ({ p }: PrecoVolatilidadeChartProps) => {
  const curvas = useMemo(() => curvasDePrecoEVolatilidade(p).map((c, i) => ({ ...c, cor: CURVE_COLORS[i % CURVE_COLORS.length] })), [p]);
  return <LineChart curvas={curvas} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />;
};

export { PrecoVolatilidadeChart };
