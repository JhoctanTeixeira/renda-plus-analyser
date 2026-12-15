import type { ReactNode } from 'react';

export type ModalDialogProps = {
  // Elemento que abre o diálogo; sem ele, o diálogo é aberto só pelo estado `aberto`
  gatilho?: ReactNode;
  // Título mostrado no cabeçalho do diálogo
  titulo: string;
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  children: ReactNode;
  // Sem portal: o diálogo fica no lugar do gatilho (necessário quando um elemento está em tela cheia)
  dentroDaTelaCheia?: boolean;
  // Largura do diálogo: editores de indicador usam 'md' (compacto); os demais, '5xl'
  largura?: 'md' | 'xl' | '5xl';
};
