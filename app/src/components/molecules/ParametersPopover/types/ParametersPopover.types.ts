import type { ReactNode } from 'react';

export type ParametersPopoverProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  periodo: string;
  onPeriodo: (valor: string) => void;
  desvios: string;
  onDesvios: (valor: string) => void;
  // Elemento em que o painel se ancora
  children: ReactNode;
};
