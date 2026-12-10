import { List } from '@chakra-ui/react';
import type { TextListProps } from './types/TextList.types';

// TextList com marcadores ou numerada, no mesmo espaçamento de todo o site
const TextList = ({ ordenada = false, children, ...demais }: TextListProps) => (
  <List.Root as={ordenada ? 'ol' : 'ul'} {...demais}>
    {children}
  </List.Root>
);

export { TextList };

export type { TextListProps } from './types/TextList.types';
