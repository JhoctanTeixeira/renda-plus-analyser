import { Box, Button, Flex, Stack, Table, Text } from '@chakra-ui/react';
import { flexRender } from '@tanstack/react-table';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { Select } from '../../atoms/Select/Select';
import { TextField } from '../../atoms/TextField/TextField';
import type { ImportedOptionsTableProps } from './types/ImportedOptionsTable.types';
import { useTabelaOpcoes } from './hooks/useTabelaOpcoes';

// Opções da planilha importada, com ordenação ao clicar no cabeçalho e filtros por código, tipo e situação
const ImportedOptionsTable = (props: ImportedOptionsTableProps) => {
  const { opcoes } = props;
  const { tabela, valorDoFiltro, definirFiltro, linhas } = useTabelaOpcoes(props);

  return (
    <Stack gap={3}>
      <Flex gap={3} wrap="wrap" align="flex-end">
        <Box w={{ base: '100%', md: 'xs' }}>
          <TextField
            label="Buscar código"
            valor={valorDoFiltro('ticker')}
            onChange={(v) => definirFiltro('ticker', v)}
            modo="text"
            placeholder="ex.: PETRA"
          />
        </Box>
        <Box w={{ base: '100%', md: '36' }}>
          <Select
            label="Tipo"
            mostrarRotulo
            largura="140px"
            value={valorDoFiltro('tipo') || 'todos'}
            onChange={(v) => definirFiltro('tipo', v === 'todos' ? '' : v)}
            opcoes={[
              { valor: 'todos', label: 'Todos' },
              { valor: 'put', label: 'PUT' },
              { valor: 'call', label: 'CALL' },
            ]}
          />
        </Box>
        <Box w={{ base: '100%', md: '36' }}>
          <Select
            label="Situação"
            mostrarRotulo
            largura="140px"
            value={valorDoFiltro('situacao') || 'todas'}
            onChange={(v) => definirFiltro('situacao', v === 'todas' ? '' : v)}
            opcoes={[
              { valor: 'todas', label: 'Todas' },
              { valor: 'ITM', label: 'ITM' },
              { valor: 'ATM', label: 'ATM' },
              { valor: 'OTM', label: 'OTM' },
            ]}
          />
        </Box>
        <Text fontSize="sm" color="fg.muted">{linhas.length} de {opcoes.length} opções</Text>
      </Flex>

      <DataTable rolavel>
        <Table.Header>
          {tabela.getHeaderGroups().map((grupo) => (
            <Table.Row key={grupo.id}>
              {grupo.headers.map((cabecalho) => {
                const ordem = cabecalho.column.getIsSorted();
                return (
                  <Table.ColumnHeader key={cabecalho.id} aria-sort={ordem === 'asc' ? 'ascending' : ordem === 'desc' ? 'descending' : 'none'}>
                    <Button size="xs" variant="plain" px={0} onClick={cabecalho.column.getToggleSortingHandler()}>
                      {flexRender(cabecalho.column.columnDef.header, cabecalho.getContext())}
                      {ordem === 'asc' ? ' ▲' : ordem === 'desc' ? ' ▼' : ''}
                    </Button>
                  </Table.ColumnHeader>
                );
              })}
            </Table.Row>
          ))}
        </Table.Header>
        <Table.Body>
          {linhas.length === 0 ? (
            <Table.Row>
              <Table.Cell colSpan={tabela.getAllColumns().length}>Nenhuma opção com esses filtros.</Table.Cell>
            </Table.Row>
          ) : (
            linhas.map((linha) => (
              <Table.Row key={linha.id}>
                {linha.getVisibleCells().map((celula) => (
                  <Table.Cell key={celula.id}>{flexRender(celula.column.columnDef.cell, celula.getContext())}</Table.Cell>
                ))}
              </Table.Row>
            ))
          )}
        </Table.Body>
      </DataTable>
    </Stack>
  );
};

export { ImportedOptionsTable };
