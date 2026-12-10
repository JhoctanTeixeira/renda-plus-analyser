import { Accordion, Box, Flex, Text } from '@chakra-ui/react';
import type { CollapsibleProps } from './types/Collapsible.types';

// Bloco que abre e fecha com o título visível, para textos longos ou opções secundárias.
// Com `destaque`, o título fica em tamanho de cabeçalho de seção.
const Collapsible = ({ titulo, subtitulo, children, aberto = false, destaque = false, acao }: CollapsibleProps) => (
  <Flex gap={2} align="flex-start">
    <Box flex="1" minW={0}>
      <Accordion.Root collapsible variant="outline" defaultValue={aberto ? ['item'] : []}>
        <Accordion.Item value="item">
          <Accordion.ItemTrigger>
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
            <Accordion.ItemIndicator />
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>
            <Accordion.ItemBody fontSize="sm" lineHeight="tall">
              {children}
            </Accordion.ItemBody>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </Box>
    {acao}
  </Flex>
);

export { Collapsible };

export type { CollapsibleProps } from './types/Collapsible.types';
