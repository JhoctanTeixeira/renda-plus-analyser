import type { ReactNode } from 'react';

export type ParametersPopoverProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  periodo: string;
  onPeriodo: (valor: string) => void;
  desvios: string;
  onDesvios: (valor: string) => void;
  // Em tela cheia o painel fica dentro do elemento em tela cheia, sem portal (senão some fora dele)
  dentroDaTelaCheia?: boolean;
  // Elemento em que o painel se ancora
  children: ReactNode;
};
