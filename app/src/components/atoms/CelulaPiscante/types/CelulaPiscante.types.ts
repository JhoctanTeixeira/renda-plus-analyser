import type { ReactNode } from 'react';

export type CelulaPiscanteProps = {
  // Texto exibido: quando muda, a célula pisca uma vez
  valor: string;
  children: ReactNode;
};
