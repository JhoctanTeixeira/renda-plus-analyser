import { Accordion, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type CollapsibleProps = {
  titulo: ReactNode;
  children: ReactNode;
  aberto?: boolean;
  destaque?: boolean;
};

// Bloco que abre e fecha com o título visível, para textos longos ou opções secundárias.
// Com `destaque`, o título fica em tamanho de cabeçalho de seção.
const Collapsible = ({ titulo, children, aberto = false, destaque = false }: CollapsibleProps) => (
  <Accordion.Root collapsible variant="outline" defaultValue={aberto ? ['item'] : []}>
    <Accordion.Item value="item">
      <Accordion.ItemTrigger>
        <Text
          as="span"
          flex="1"
          fontSize={destaque ? 'xl' : 'sm'}
          fontWeight={destaque ? 'semibold' : undefined}
          color={destaque ? 'fg' : 'fg.muted'}
        >
          {titulo}
        </Text>
        <Accordion.ItemIndicator />
      </Accordion.ItemTrigger>
      <Accordion.ItemContent>
        <Accordion.ItemBody fontSize="sm" lineHeight="tall">
          {children}
        </Accordion.ItemBody>
      </Accordion.ItemContent>
    </Accordion.Item>
  </Accordion.Root>
);

export { Collapsible };
export type { CollapsibleProps };
