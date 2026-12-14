import type { ReactNode } from 'react';
import type { IconButtonProps } from '@chakra-ui/react';

export type BotaoBarraProps = Omit<IconButtonProps, 'aria-label' | 'children'> & {
  // Nome acessível do botão (leitores de tela e dica do tooltip)
  ariaLabel: string;
  children: ReactNode;
  // 'barra': quadrado de 8 (2rem) com cantos arredondados, para a barra de ações do gráfico; 'compacto': ícone pequeno da legenda
  tamanho?: 'compacto' | 'barra';
};
