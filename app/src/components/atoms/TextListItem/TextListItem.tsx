import { List } from '@chakra-ui/react';
import type { TextListItemProps } from './types/TextListItem.types';

// Item de uma TextList
const TextListItem = ({ children }: TextListItemProps) => <List.Item>{children}</List.Item>;

export { TextListItem };

export type { TextListItemProps } from './types/TextListItem.types';
