import type { ReactNode, RefObject } from 'react';

export type ChartMenuOpcao = { valor: string; label: string };

export type ChartMenuGrupo = {
  label: string;
  valor: string;
  opcoes: ChartMenuOpcao[];
  onChange: (valor: string) => void;
};

export type ChartMenuAcao = { valor: string; label: string; icone?: ReactNode; onSelecionar: () => void };

// Camada que se liga e desliga no gráfico (item de marcar)
export type ChartMenuCamada = { valor: string; label: string; marcado: boolean; desabilitado?: boolean; onMudar: (marcado: boolean) => void };

// Grupo de indicadores por categoria (ex.: Volatilidade), com itens de marcar
export type ChartMenuIndicadoresGrupo = { categoria: string; itens: ChartMenuCamada[] };

export type ChartMenuProps = {
  grupos: ChartMenuGrupo[];
  camadas?: ChartMenuCamada[];
  indicadores?: ChartMenuIndicadoresGrupo[];
  acoes: ChartMenuAcao[];
  // Em tela cheia, o menu fica dentro da moldura (sem portal), pois só ela aparece na tela
  dentroDaTelaCheia?: boolean;
  // Elemento cujo canto superior esquerdo serve de âncora: o menu abre a partir dali, com uma pequena margem
  ancora?: RefObject<HTMLElement | null>;
};
