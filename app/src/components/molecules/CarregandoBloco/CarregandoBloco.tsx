import { Box, Skeleton, VisuallyHidden } from '@chakra-ui/react';
import type { CarregandoBlocoProps } from './types/CarregandoBloco.types';

// Espaço reservado enquanto um conteúdo carrega: um Skeleton do Chakra, anunciado como status para leitores de tela
const CarregandoBloco = ({ rotulo, altura, proporcao, sobreposto = false }: CarregandoBlocoProps) => (
  <Box
    role="status"
    aria-busy="true"
    position={sobreposto ? 'absolute' : 'relative'}
    inset={sobreposto ? 0 : undefined}
    zIndex={sobreposto ? 5 : undefined}
    w="100%"
    h={sobreposto ? undefined : altura}
    aspectRatio={sobreposto ? undefined : proporcao}
    pointerEvents="none"
  >
    <Skeleton h="100%" w="100%" rounded="sm" />
    <VisuallyHidden>{rotulo}</VisuallyHidden>
  </Box>
);

export { CarregandoBloco };

export type { CarregandoBlocoProps } from './types/CarregandoBloco.types';
