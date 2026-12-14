import type { ReactNode } from 'react';

// Ação da coluna lateral do desktop: tela cheia e modo claro ou escuro
export type AcaoMenuLateral = {
  valor: string;
  label: string;
  icone: ReactNode;
  onSelecionar: () => void;
};

export type MenuAcoesLateralProps = {
  acoes: AcaoMenuLateral[];
  // Lateral recolhida: só os ícones, com o nome no acessível e no título
  recolhido?: boolean;
};
