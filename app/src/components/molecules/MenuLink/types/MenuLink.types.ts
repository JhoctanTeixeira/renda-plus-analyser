import type { LinkProps } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export type MenuLinkProps = LinkProps & {
  caminho: string;
  children: ReactNode;
};
