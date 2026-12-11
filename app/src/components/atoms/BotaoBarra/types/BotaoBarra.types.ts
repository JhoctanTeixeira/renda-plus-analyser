import type { ReactNode } from 'react';
import type { IconButtonProps } from '@chakra-ui/react';

export type BotaoBarraProps = Omit<IconButtonProps, 'aria-label' | 'children'> & {
  // Nome acessível do botão (aparece para leitores de tela e no título)
  ariaLabel: string;
  children: ReactNode;
};
