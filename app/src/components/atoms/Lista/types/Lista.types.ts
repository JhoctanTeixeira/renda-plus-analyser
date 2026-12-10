import type { ReactNode } from 'react';
import type { ListRootProps } from '@chakra-ui/react';

export type ListaProps = Omit<ListRootProps, 'as'> & {
  // Lista numerada (ol) ou com marcadores (ul)
  ordenada?: boolean;
  children: ReactNode;
};
