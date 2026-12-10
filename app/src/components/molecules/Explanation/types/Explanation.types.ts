import type { ReactNode } from 'react';

export type Fonte = { label: string; url: string };

export type ExplanationProps = {
  // Nome do cartão, usado no título do diálogo
  titulo: string;
  children: ReactNode;
  fontes?: Fonte[];
};
