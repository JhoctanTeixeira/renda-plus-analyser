import type { ReactNode } from 'react';

export type ChartMenuOpcao = { valor: string; label: string };

export type ChartMenuGrupo = {
  label: string;
  valor: string;
  opcoes: ChartMenuOpcao[];
  onChange: (valor: string) => void;
};

export type ChartMenuAcao = { valor: string; label: string; icone?: ReactNode; onSelecionar: () => void };

export type ChartMenuProps = {
  grupos: ChartMenuGrupo[];
  acoes: ChartMenuAcao[];
};
