import { SliderField } from '../../atoms/SliderField/SliderField';
import { useEffect, useRef, useState } from 'react';
import { Box, Stack, Text } from '@chakra-ui/react';
import { position } from '../../../lib/financas/position';
import { formatNumber } from '../../../utils/numbers';
import { positionParams, type PricingParams } from '../../../lib/simulador/simulator';
import { COR_GRAFICO } from '../../../lib/constants';
import { useColorMode } from '../../../lib/tema/hooks/useColorMode';

type Props = { p: PricingParams };

// Superfície do resultado por preço do ativo e dias úteis até o vencimento (Plotly, carregado sob demanda)
const Surface3D = ({ p }: Props) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [volPct, setVolPct] = useState<number | null>(null);
  const volAtual = volPct ?? Math.round(p.vol * 100);
  const { modo } = useColorMode();

  useEffect(() => {
    let cancelado = false;
    const desenhar = async () => {
      if (!divRef.current) return;
      const { default: Plotly } = await import('plotly.js-dist-min');
      if (cancelado || !divRef.current) return;
      const vol = volAtual / 100;
      const nS = 40;
      const nD = 30;
      const precos: number[] = [];
      const dias: number[] = [];
      for (let i = 0; i <= nS; i++) precos.push(Math.round((p.S * 0.6 + (p.S * 0.8 * i) / nS) * 100) / 100);
      for (let j = 0; j <= nD; j++) dias.push(Math.round((p.diasAte * j) / nD));
      const z = dias.map((d) => precos.map((S) => position(positionParams(p), S, vol, d).pl));
      await Plotly.react(
        divRef.current,
        [{ type: 'surface', x: precos, y: dias, z, colorscale: 'Viridis', showscale: false }] as never,
        {
          margin: { l: 0, r: 0, t: 0, b: 0 },
          paper_bgcolor: 'rgba(0,0,0,0)',
          font: { color: COR_GRAFICO[modo].texto },
          scene: {
            bgcolor: 'rgba(0,0,0,0)',
            xaxis: { title: { text: 'Preço da ação' } },
            yaxis: { title: { text: 'Dias úteis para vencimento' } },
            zaxis: { title: { text: 'Resultado financeiro' } },
          },
        } as never,
        { responsive: true, displayModeBar: false },
      );
    };
    void desenhar();
    return () => {
      cancelado = true;
    };
  }, [p, volAtual, modo]);

  return (
    <Stack gap={3}>
      <Text fontSize="sm">
        Volatilidade do gráfico: <b>{formatNumber(volAtual, 1)}%</b>
      </Text>
      <SliderField valor={volAtual} onMudar={setVolPct} min={5} max={80} step={1} label="Volatilidade do gráfico 3D" largura="360px" />
      <Box ref={divRef} h="460px" w="100%" />
    </Stack>
  );
};

export { Surface3D };
