import { useMemo } from 'react';
import { Stack, Text } from '@chakra-ui/react';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { ScenarioTable } from '../PositionSimulator/ScenarioTable/ScenarioTable';
import { CURVE_COLORS } from '../../../lib/simulador/curvas';
import { cenariosDePrecoEVolatilidade, curvasDePrecoEVolatilidade } from '../../../lib/financas/cenarios';
import { formatBRL, signed } from '../../../lib/formatacao/numbers';
import { AJUDA_PRECO_VOLATILIDADE } from './types/PrecoVolatilidadeChart.types';
import type { PrecoVolatilidadeChartProps } from './types/PrecoVolatilidadeChart.types';

// Visão exclusiva do gráfico preço × volatilidade: o resultado da posição em função do preço da ação, com a volatilidade mudando entre as curvas
const PrecoVolatilidadeChart = ({ p, temEntrada }: PrecoVolatilidadeChartProps) => {
  const curvas = useMemo(() => curvasDePrecoEVolatilidade(p).map((c, i) => ({ ...c, cor: CURVE_COLORS[i % CURVE_COLORS.length] })), [p]);
  const linhas = useMemo(
    () =>
      cenariosDePrecoEVolatilidade(p).map((l) => ({
        chave: l.chave,
        texto: `${signed(Math.round(l.variacao * 100))}% (${formatBRL(l.S)}), vol. ${signed(l.pontosDeVolatilidade)} p.p.`,
        plHoje: l.plHoje,
        plVencimento: l.plVencimento,
      })),
    [p],
  );
  return (
    <Stack gap={4}>
      <Stack gap={3}>
        <LineChart curvas={curvas} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />
        <Text fontSize="xs" color="fg.muted">
          Linha vertical: cotação atual. Cada curva usa uma volatilidade; quanto maior a volatilidade, mais o resultado se afasta do vencimento.
        </Text>
      </Stack>
      {temEntrada && (
        <ScenarioTable
          titulo="Preço × volatilidade"
          primeiraColuna={{ titulo: 'Ativo e volatilidade', ajuda: AJUDA_PRECO_VOLATILIDADE }}
          linhas={linhas}
        />
      )}
    </Stack>
  );
};

export { PrecoVolatilidadeChart };
