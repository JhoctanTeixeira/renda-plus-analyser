import { Table } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type TabelaProps = {
  children: ReactNode;
  minW?: string;
};

// Tabela com rolagem horizontal no celular
const Tabela = ({ children, minW }: TabelaProps) => (
  <Table.ScrollArea borderWidth="1px" rounded="md">
    <Table.Root size="sm" variant="line" minW={minW}>
      {children}
    </Table.Root>
  </Table.ScrollArea>
);

export { Tabela };
