import type { ReactNode } from 'react';

export type CollapsibleProps = {
  titulo: ReactNode;
  // Linha curta de apoio abaixo do título, visível mesmo com o bloco recolhido
  subtitulo?: string;
  children: ReactNode;
  aberto?: boolean;
  destaque?: boolean;
  // Ação ao lado do cabeçalho, fora do botão que abre e fecha (ex.: remover)
  acao?: ReactNode;
};
