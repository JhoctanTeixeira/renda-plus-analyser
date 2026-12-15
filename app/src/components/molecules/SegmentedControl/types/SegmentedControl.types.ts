import type { ReactNode } from 'react';

export type Opcao<T extends string> = { valor: T; label: string; icone?: ReactNode };

export type SegmentedControlProps<T extends string> = {
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (valor: T) => void;
  label: string;
  // Em telas pequenas mostra só o ícone; o rótulo continua acessível e aparece como dica
  somenteIconeNoMobile?: boolean;
  // Mostra sempre só o ícone (o nome aparece na dica e no nome acessível)
  somenteIcone?: boolean;
  // Ocupa a largura do espaço disponível em todas as telas, em vez de só no celular
  larguraTotal?: boolean;
};
