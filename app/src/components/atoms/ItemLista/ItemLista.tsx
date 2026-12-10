import { List } from '@chakra-ui/react';
import type { ItemListaProps } from './types/ItemLista.types';

// Item de uma Lista
const ItemLista = ({ children }: ItemListaProps) => <List.Item>{children}</List.Item>;

export { ItemLista };

export type { ItemListaProps } from './types/ItemLista.types';
