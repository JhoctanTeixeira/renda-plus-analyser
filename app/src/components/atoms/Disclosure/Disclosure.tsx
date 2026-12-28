import { Accordion } from '@chakra-ui/react';
import type { DisclosureProps } from './types/Disclosure.types';

// Bloco que abre e fecha, com o cabeçalho em volta do botão e o conteúdo recolhível
const Disclosure = ({ cabecalho, children, aberto = false }: DisclosureProps) => (
  <Accordion.Root collapsible variant="outline" defaultValue={aberto ? ['item'] : []}>
    <Accordion.Item value="item">
      <Accordion.ItemTrigger cursor="pointer">
        {cabecalho}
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

export { Disclosure };

export type { DisclosureProps } from './types/Disclosure.types';
