import { useRef } from 'react';
import { Box, Stack, Table, Text } from '@chakra-ui/react';
import type { DataTableProps } from './types/DataTable.types';
import { useTemRolagem } from './hooks/useTemRolagem';

// Tabela de largura total. Quando as colunas não cabem, a tabela rola na horizontal dentro do cartão, em qualquer tamanho de tela (nunca corta colunas).
// Com rolagem, a barra fica sempre visível (sistemas com barra sobreposta, como macOS e celular, só a mostram ao rolar) e uma dica aparece acima.
// Cabeçalho em verde pastel suave, linhas alternadas e total destacado, usando os tokens do tema.
const DataTable = ({ children }: DataTableProps) => {
  const caixaRef = useRef<HTMLDivElement>(null);
  const temRolagem = useTemRolagem(caixaRef);

  return (
    <Stack gap={1}>
      {temRolagem && <Text fontSize="xs" color="fg.muted">Tabela mais larga que a tela: role para o lado para ver todas as colunas.</Text>}
      <Box ref={caixaRef} borderWidth="1px" borderColor="border.emphasized" rounded="md" overflowX={temRolagem ? 'scroll' : 'auto'} overflowY="auto" maxH={{ base: '60vh', md: '70vh' }}>
        <Table.Root
          size="sm"
          variant="line"
          width="100%"
          tableLayout="auto"
          css={{
            '& thead': { bg: 'pastelGreen.subtle' },
            // Cabeçalho fixo ao rolar a tabela na vertical
            '& thead th': { position: 'sticky', top: 0, zIndex: 1, bg: 'pastelGreen.subtle' },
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
    </Stack>
  );
};

export { DataTable };

export type { DataTableProps } from './types/DataTable.types';
