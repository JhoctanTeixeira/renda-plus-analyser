import { Box, Table } from '@chakra-ui/react';
import type { DataTableProps } from './types/DataTable.types';

// Tabela de largura total: as colunas se ajustam ao espaço, sem rolagem horizontal (exceto quando rolavel, para tabelas largas).
// Cabeçalho em verde pastel suave, linhas alternadas e total destacado, usando os tokens do tema.
const DataTable = ({ children, rolavel = false }: DataTableProps) => (
  <Box borderWidth="1px" borderColor="border.emphasized" rounded="md" overflowX={rolavel ? 'auto' : { base: 'auto', md: 'hidden' }}>
    <Table.Root
      size="sm"
      variant="line"
      width="100%"
      tableLayout="auto"
      css={{
        '& thead': { bg: 'pastelGreen.subtle' },
        '& th': { color: 'fg.muted', fontWeight: 'semibold', fontSize: 'xs', textTransform: 'uppercase', letterSpacing: 'normal', whiteSpace: 'normal' },
        '& tbody tr:nth-of-type(even)': { bg: 'bg.muted' },
        '& tr': { borderBottomWidth: '1px', borderColor: 'border.emphasized' },
        '& th, & td': { borderInlineEndWidth: '1px', borderColor: 'border.emphasized', px: 2 },
        '& th:last-child, & td:last-child': { borderInlineEndWidth: '0' },
        '& tfoot': { bg: 'pastelGreen.muted', fontWeight: 'semibold' },
      }}
    >
      {children}
    </Table.Root>
  </Box>
);

export { DataTable };

export type { DataTableProps } from './types/DataTable.types';
