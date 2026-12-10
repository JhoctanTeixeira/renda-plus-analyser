import type { ReactNode } from 'react';

export type DisclosureProps = {
  // Conteúdo do botão que abre e fecha (título e indicador ficam por conta do átomo)
  cabecalho: ReactNode;
  children: ReactNode;
  aberto?: boolean;
};
