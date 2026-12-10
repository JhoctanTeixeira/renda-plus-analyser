import type { ReactNode } from 'react';
import type { ListRootProps } from '@chakra-ui/react';

export type TextListProps = Omit<ListRootProps, 'as'> & {
  // TextList numerada (ol) ou com marcadores (ul)
  ordenada?: boolean;
  children: ReactNode;
};
