import { useEffect, useRef, useState } from 'react';
import { Box, Input, Stack, Text } from '@chakra-ui/react';
import { posicao } from '../../../lib/posicao';
import { numero } from '../../../lib/numeros';
import { paramsPosicao, type ParamsCalc } from '../../../lib/simulador';
import { COR_GRAFICO } from '../../../lib/constants';
import { useModo } from '../../../lib/useModo';

type Props = { p: ParamsCalc };

// Superfície do resultado por preço do ativo e dias úteis até o vencimento (Plotly, carregado sob demanda)
const Superficie3d = ({ p }: Props) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [volPct, setVolPct] = useState<number | null>(null);
  const volAtual = volPct ?? Math.round(p.vol * 100);
  const { modo } = useModo();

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
      const z = dias.map((d) => precos.map((S) => posicao(paramsPosicao(p), S, vol, d).pl));
      await Plotly.react(
        divRef.current,
        [{ type: 'surface', x: precos, y: dias, z, colorscale: 'Jet', showscale: false }] as never,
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
        Volatilidade do gráfico: <b>{numero(volAtual, 1)}%</b>
      </Text>
      <Input
        type="range"
        min={5}
        max={80}
        step={1}
        value={volAtual}
        onChange={(e) => setVolPct(Number(e.target.value))}
        aria-label="Volatilidade do gráfico 3D"
        maxW="360px"
      />
      <Box ref={divRef} h="460px" w="100%" />
    </Stack>
  );
};

export { Superficie3d };
