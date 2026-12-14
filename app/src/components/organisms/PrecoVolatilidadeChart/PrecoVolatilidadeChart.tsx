import { useMemo } from 'react';
import { Stack, Text } from '@chakra-ui/react';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { CURVE_COLORS } from '../../../lib/simulador/curvas';
import { curvasDePrecoEVolatilidade } from '../../../lib/financas/cenarios';
import type { PrecoVolatilidadeChartProps } from './types/PrecoVolatilidadeChart.types';

// Visão exclusiva do gráfico preço × volatilidade: o resultado da posição em função do preço da ação, com a volatilidade mudando entre as curvas
const PrecoVolatilidadeChart = ({ p }: PrecoVolatilidadeChartProps) => {
  const curvas = useMemo(() => curvasDePrecoEVolatilidade(p).map((c, i) => ({ ...c, cor: CURVE_COLORS[i % CURVE_COLORS.length] })), [p]);
  return (
    <Stack gap={3}>
      <LineChart curvas={curvas} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />
      <Text fontSize="xs" color="fg.muted">
        Linha vertical: cotação atual. Cada curva usa uma volatilidade; quanto maior a volatilidade, mais o resultado se afasta do vencimento.
      </Text>
    </Stack>
  );
};

export { PrecoVolatilidadeChart };
