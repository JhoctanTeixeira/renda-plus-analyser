import { useEffect, useRef, useState } from 'react';
import { COR_GRAFICO } from '../../../../lib/constants';
import { useColorMode } from '../../../../lib/tema/hooks/useColorMode';
import { gradeDaSuperficie } from '../../../../lib/simulador/superficie';
import type { Surface3DProps } from '../types/Surface3D.types';

// Desenha a superfície com Plotly (carregado sob demanda) e controla a volatilidade do gráfico
const useSuperficie3D = ({ p }: Surface3DProps) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [volPct, setVolPct] = useState<number | null>(null);
  // Falso até o Plotly desenhar a primeira vez: enquanto isso, a área mostra o carregamento
  const [pronto, setPronto] = useState(false);
  const volAtual = volPct ?? Math.round(p.vol * 100);
  const { modo } = useColorMode();

  useEffect(() => {
    let cancelado = false;
    const desenhar = async () => {
      if (!divRef.current) return;
      const { default: Plotly } = await import('plotly.js-dist-min');
      if (cancelado || !divRef.current) return;
      const { precos, dias, z } = gradeDaSuperficie(p, volAtual / 100);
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
      setPronto(true);
    };
    void desenhar();
    return () => {
      cancelado = true;
    };
  }, [p, volAtual, modo]);

  return { divRef, volAtual, setVolPct, pronto };
};

export { useSuperficie3D };
