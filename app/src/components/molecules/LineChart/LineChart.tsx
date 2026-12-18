import { useState } from 'react';
import { Chart, useChart } from '@chakra-ui/charts';
import { CartesianGrid, Legend, LineChart as RechartsLineChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Text } from '@chakra-ui/react';
import { formatNumber } from '../../../lib/formatacao/numbers';
import { marcasDoEixo } from '../../../lib/graficos/marcasDoEixo';
import { QuoteTooltip } from '../QuoteTooltip/QuoteTooltip';
import type { LineChartProps } from './types/LineChart.types';

// Curvas de resultado em função do preço do ativo, com o Chakra Charts (Recharts por baixo)
const LineChart = ({ curvas, precoAtual, referencias = [] }: LineChartProps) => {
  const [dataHoje] = useState(() => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
  // Cada curva vira uma série; todas compartilham a mesma grade de preços
  const dados = (curvas[0]?.pontos ?? []).map((p, i) => ({
    preco: p.S,
    ...Object.fromEntries(curvas.map((c, k) => [`curva${k}`, c.pontos[i]?.v ?? 0])),
  }));
  // Marcas redondas no eixo do preço, dentro da faixa mostrada
  const precos = dados.map((d) => d.preco);
  const marcasDePreco = marcasDoEixo(Math.min(...precos), Math.max(...precos));
  const chart = useChart<Record<string, number>>({
    data: dados,
    series: curvas.map((c, k) => ({ name: `curva${k}`, color: c.cor, label: c.nome })),
  });

  return curvas.length === 0 ? (
    <Text fontSize="sm" color="fg.muted">
      Marque ao menos uma curva para ver o gráfico.
    </Text>
  ) : (
    <Chart.Root maxH="sm" chart={chart}>
      <ResponsiveContainer width="100%" height={320}>
        <RechartsLineChart data={chart.data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={chart.color('border')} vertical={false} />
          <XAxis
            dataKey="preco"
            type="number"
            domain={['dataMin', 'dataMax']}
            ticks={marcasDePreco}
            tickFormatter={(v: number) => formatNumber(v, 2)}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis tickFormatter={(v: number) => formatNumber(v, 2)} tickLine={false} axisLine={false} width="auto" />
          <ReferenceLine y={0} stroke={chart.color('fg.muted')} strokeDasharray="4 4" />
          <ReferenceLine
            x={precoAtual}
            stroke={chart.color('fg.muted')}
            strokeDasharray="2 3"
            label={{ value: 'Cotação', position: 'insideBottom', fill: chart.color('fg.muted') }}
          />
          {referencias.map((referencia) => (
            <ReferenceLine
              key={referencia.rotulo}
              x={referencia.x}
              y={referencia.y}
              stroke={chart.color('fg.muted')}
              strokeDasharray="6 4"
              label={
                referencia.rotulo
                  ? {
                      value: referencia.rotulo,
                      position: referencia.posicao === 'base' ? 'insideBottom' : 'insideTop',
                      fill: chart.color('fg.muted'),
                    }
                  : undefined
              }
            />
          ))}
          <Tooltip
            cursor={{ stroke: chart.color('border.emphasized'), strokeDasharray: '4 4' }}
            animationDuration={100}
            content={<QuoteTooltip precoAtual={precoAtual} nomesDasCurvas={curvas.map((c) => c.nome)} data={dataHoje} />}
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

export type { Curva, LineChartProps } from './types/LineChart.types';
