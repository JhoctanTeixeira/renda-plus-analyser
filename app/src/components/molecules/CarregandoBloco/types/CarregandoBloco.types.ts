import type { BoxProps } from '@chakra-ui/react';

export type CarregandoBlocoProps = {
  // Texto para leitor de tela, ex.: "Carregando gráfico"
  rotulo: string;
  altura?: BoxProps['h'];
  proporcao?: BoxProps['aspectRatio'];
  // Cobre o bloco pai inteiro (o pai precisa estar posicionado)
  sobreposto?: boolean;
};
