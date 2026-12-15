import type { ReactNode } from 'react';
import { LuChartArea, LuChartColumn, LuChartLine, LuCircleDot, LuEllipsis, LuMinus, LuSquareDashed, LuStepForward } from 'react-icons/lu';
import type { EstiloDoTraco, TipoDeLinha } from '../../../../lib/indicadores/estiloDasLinhas';

// Ícone de cada tipo de linha, para reconhecer o desenho antes de ler o nome
export const ICONE_DO_TIPO: Record<TipoDeLinha, ReactNode> = {
  linha: <LuChartLine />,
  degraus: <LuStepForward />,
  area: <LuChartArea />,
  colunas: <LuChartColumn />,
  circulos: <LuCircleDot />,
};

// Ícone de cada traço: linha cheia, tracejada e pontilhada
export const ICONE_DO_TRACO: Record<EstiloDoTraco, ReactNode> = {
  solido: <LuMinus />,
  tracejado: <LuSquareDashed />,
  pontilhado: <LuEllipsis />,
};
