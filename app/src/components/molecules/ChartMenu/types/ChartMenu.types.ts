import type { ReactNode, RefObject } from 'react';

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
  // Em tela cheia, o menu fica dentro da moldura (sem portal), pois só ela aparece na tela
  dentroDaTelaCheia?: boolean;
  // Elemento cujo canto superior esquerdo serve de âncora: o menu abre a partir dali, com uma pequena margem
  ancora?: RefObject<HTMLElement | null>;
};
