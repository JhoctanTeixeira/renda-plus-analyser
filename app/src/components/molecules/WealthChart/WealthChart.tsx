import { Chart, useChart } from '@chakra-ui/charts';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatBRL, formatCompact } from '../../../lib/formatacao/numbers';
import type { WealthChartProps } from './types/WealthChart.types';

// Evolução do patrimônio: valor investido e total com juros por mês, com legenda e detalhe ao passar o mouse
const WealthChart = ({ meses }: WealthChartProps) => {
  const linhas = meses.map((m) => ({ mes: `Mês ${m.n}`, investido: m.investido, comJuros: m.C }));
  // Uma marca por ano, para os rótulos do eixo não caírem em meses irregulares
  const marcasDoAno = linhas.filter((_, i) => (i + 1) % 12 === 0).map((l) => l.mes);
  const chart = useChart({
    data: linhas,
    series: [
      { name: 'investido', color: 'fg.muted', label: 'Valor investido' },
      { name: 'comJuros', color: 'ganho.solid', label: 'Total com juros' },
    ],
  });

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chart.data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={chart.color('border')} vertical={false} />
          <XAxis
            dataKey={chart.key('mes')}
            ticks={marcasDoAno}
            interval={0}
            tick={{ fill: chart.color('fg.muted') }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(valor) => `R$ ${formatCompact(Number(valor))}`}
            tick={{ fill: chart.color('fg.muted') }}
            tickLine={false}
            axisLine={false}
            width="auto"
          />
          <Tooltip
            cursor={{ stroke: chart.color('border.emphasized'), strokeDasharray: '4 4' }}
            animationDuration={100}
            content={<Chart.Tooltip formatter={(valor) => formatBRL(Number(valor))} />}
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
              dot={{ r: 3, fill: chart.color(item.color), strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Chart.Root>
  );
};

export { WealthChart };

export type { WealthChartProps } from './types/WealthChart.types';
