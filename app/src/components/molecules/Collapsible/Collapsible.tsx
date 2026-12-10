import { Box, Flex, Text } from '@chakra-ui/react';
import { Disclosure } from '../../atoms/Disclosure/Disclosure';
import type { CollapsibleProps } from './types/Collapsible.types';

// Bloco que abre e fecha com o título visível, para textos longos ou opções secundárias.
// Com `destaque`, o título fica em tamanho de cabeçalho de seção.
const Collapsible = ({ titulo, subtitulo, children, aberto = false, destaque = false, acao }: CollapsibleProps) => (
  <Flex gap={2} align="flex-start">
    <Box flex="1" minW={0}>
      <Disclosure
        aberto={aberto}
        cabecalho={
          <Box as="span" flex="1" textAlign="left">
            <Text
              as="span"
              display="block"
              fontSize={destaque ? 'xl' : 'sm'}
              fontWeight={destaque ? 'semibold' : undefined}
              color={destaque ? 'fg' : 'fg.muted'}
            >
              {titulo}
            </Text>
            {subtitulo && (
              <Text as="span" display="block" fontSize="sm" color="fg.muted">
                {subtitulo}
              </Text>
            )}
          </Box>
        }
      >
        {children}
      </Disclosure>
    </Box>
    {acao}
  </Flex>
);

export { Collapsible };

export type { CollapsibleProps } from './types/Collapsible.types';
