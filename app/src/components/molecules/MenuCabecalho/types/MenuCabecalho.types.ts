import type { ReactNode } from 'react';

// Ação do menu do cabeçalho: recarregar, tela cheia e modo claro ou escuro
export type MenuCabecalhoAcao = {
  valor: string;
  label: string;
  icone: ReactNode;
  onSelecionar: () => void;
};

export type MenuCabecalhoProps = {
  acoes: MenuCabecalhoAcao[];
};
