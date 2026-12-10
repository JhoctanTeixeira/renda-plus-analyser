import { Accordion } from '@chakra-ui/react';
import type { AcordeaoProps } from './types/Acordeao.types';

// Bloco que abre e fecha, com o cabeçalho em volta do botão e o conteúdo recolhível
const Acordeao = ({ cabecalho, children, aberto = false }: AcordeaoProps) => (
  <Accordion.Root collapsible variant="outline" defaultValue={aberto ? ['item'] : []}>
    <Accordion.Item value="item">
      <Accordion.ItemTrigger>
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

export { Acordeao };

export type { AcordeaoProps } from './types/Acordeao.types';
