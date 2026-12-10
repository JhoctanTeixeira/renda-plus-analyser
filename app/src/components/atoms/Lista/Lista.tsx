import { List } from '@chakra-ui/react';
import type { ListaProps } from './types/Lista.types';

// Lista com marcadores ou numerada, no mesmo espaçamento de todo o site
const Lista = ({ ordenada = false, children, ...demais }: ListaProps) => (
  <List.Root as={ordenada ? 'ol' : 'ul'} {...demais}>
    {children}
  </List.Root>
);

export { Lista };

export type { ListaProps } from './types/Lista.types';
