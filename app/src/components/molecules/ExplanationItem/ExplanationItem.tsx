import { Box, Flex } from '@chakra-ui/react';
import type { ExplanationItemProps } from './types/ExplanationItem.types';

// Parágrafo da explicação com um ícone à esquerda, para o leitor achar o assunto de relance
const ExplanationItem = ({ icone, children }: ExplanationItemProps) => (
  <Flex gap={3} align="flex-start">
    <Flex as="span" color="pastelGreen.fg" fontSize="xl" flexShrink={0} pt={0.5}>
      {icone}
    </Flex>
    <Box minW={0} flex="1">
      {children}
    </Box>
  </Flex>
);

export { ExplanationItem };

export type { ExplanationItemProps } from './types/ExplanationItem.types';
