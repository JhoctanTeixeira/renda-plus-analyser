import { useState } from 'react';
import { Chart, useChart } from '@chakra-ui/charts';
import { CartesianGrid, Legend, LineChart as RechartsLineChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Text } from '@chakra-ui/react';
import { formatNumber } from '../../../lib/numbers';
import { CotacaoTooltip } from '../CotacaoTooltip/CotacaoTooltip';

type Curva = { cor: string; nome: string; pontos: { S: number; v: number }[] };

type LineChartProps = {
  curvas: Curva[];
  minS: number;
  maxS: number;
  precoAtual: number;
};

// Curvas de resultado em função do preço do ativo, com o Chakra Charts (Recharts por baixo)
const LineChart = ({ curvas, precoAtual }: LineChartProps) => {
  const [dataHoje] = useState(() => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
  // Cada curva vira uma série; todas compartilham a mesma grade de preços
  const dados = (curvas[0]?.pontos ?? []).map((p, i) => ({
    preco: p.S,
    ...Object.fromEntries(curvas.map((c, k) => [`curva${k}`, c.pontos[i]?.v ?? 0])),
  }));
  const chart = useChart<Record<string, number>>({
    data: dados,
    series: curvas.map((c, k) => ({ name: `curva${k}`, color: c.cor, label: c.nome })),
  });

  return curvas.length === 0 ? (
    <Text fontSize="sm" color="fg.muted">Marque ao menos uma curva para ver o gráfico.</Text>
  ) : (
    <Chart.Root maxH="sm" chart={chart}>
      <ResponsiveContainer width="100%" height={320}>
      <RechartsLineChart data={chart.data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={chart.color('border')} vertical={false} />
        <XAxis dataKey="preco" tickFormatter={(v: number) => formatNumber(v, 2)} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tickFormatter={(v: number) => formatNumber(v, 2)} tickLine={false} axisLine={false} width="auto" />
        <ReferenceLine y={0} stroke={chart.color('fg.muted')} strokeDasharray="4 4" />
        <ReferenceLine x={precoAtual} stroke={chart.color('fg.muted')} strokeDasharray="2 3" label="Cotação" />
        <Tooltip
          cursor={{ stroke: chart.color('border.emphasized'), strokeDasharray: '4 4' }}
          animationDuration={100}
          content={<CotacaoTooltip precoAtual={precoAtual} nomesDasCurvas={curvas.map((c) => c.nome)} data={dataHoje} />}
        />
        <Legend content={<Chart.Legend />} />
        {chart.series.map((item) => (
          <Line
            key={item.name}
            isAnimationActive={false}
            dataKey={chart.key(item.name)}
            name={item.label as string}
            stroke={chart.color(item.color)}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </RechartsLineChart>
      </ResponsiveContainer>
    </Chart.Root>
  );
};

export { LineChart };
export type { Curva };
