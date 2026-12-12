import { chakra } from '@chakra-ui/react';
import { caminhoDaLinha, variacaoDaSerie } from '../../../lib/graficos/sparkline';
import type { SparklineProps } from './types/Sparkline.types';

// Mini gráfico de linha dos preços recentes: azul se a série subiu, vermelhão se caiu (com o texto da variação ao lado)
const Sparkline = ({ valores, largura = 48, altura = 16 }: SparklineProps) => {
  const caminho = caminhoDaLinha(valores, largura, altura);
  if (!caminho) return null;
  const cor = variacaoDaSerie(valores) >= 0 ? 'ganho.solid' : 'perda.solid';
  return (
    <chakra.svg viewBox={`0 0 ${largura} ${altura}`} w="12" h="4" flexShrink={0} color={cor} aria-hidden>
      <path d={caminho} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </chakra.svg>
  );
};

export { Sparkline };
