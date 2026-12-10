import type { ReactNode } from 'react';

export type SectionHeaderProps = {
  titulo: string;
  subtitulo?: string;
  icone?: ReactNode;
  // Ícone de explicação, mostrado no canto direito do cabeçalho
  explicacao?: ReactNode;
};
