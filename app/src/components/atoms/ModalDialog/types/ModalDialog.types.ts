import type { ReactNode } from 'react';

export type ModalDialogProps = {
  // Elemento que abre o diálogo
  gatilho: ReactNode;
  // Título mostrado no cabeçalho do diálogo
  titulo: string;
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  children: ReactNode;
};
