import { Box, Button, Flex, Stack, Table } from '@chakra-ui/react';
import { flexRender } from '@tanstack/react-table';
import { LuArrowDown, LuArrowUp, LuArrowUpDown } from 'react-icons/lu';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { Select } from '../../atoms/Select/Select';
import { TextField } from '../../atoms/TextField/TextField';
import { PaginacaoTabela } from '../../molecules/PaginacaoTabela/PaginacaoTabela';
import type { ImportedOptionsTableProps } from './types/ImportedOptionsTable.types';
import { useTabelaOpcoes } from './hooks/useTabelaOpcoes';
import { AJUDA_COLUNAS } from './utils/colunasOpcoes';

// Opções da planilha importada, com ordenação ao clicar no cabeçalho, filtros por código, tipo e situação, e paginação
const ImportedOptionsTable = (props: ImportedOptionsTableProps) => {
  const { tabela, valorDoFiltro, definirFiltro, linhas, totalFiltrado } = useTabelaOpcoes(props);
  const { pageIndex, pageSize } = tabela.getState().pagination;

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
      </Flex>

      <DataTable>
        <Table.Header>
          {tabela.getHeaderGroups().map((grupo) => (
            <Table.Row key={grupo.id}>
              {grupo.headers.map((cabecalho) => {
                const ordem = cabecalho.column.getIsSorted();
                const Icone = ordem === 'asc' ? LuArrowUp : ordem === 'desc' ? LuArrowDown : LuArrowUpDown;
                const rotulo = flexRender(cabecalho.column.columnDef.header, cabecalho.getContext());
                const ajuda = AJUDA_COLUNAS[cabecalho.column.id];
                return (
                  <Table.ColumnHeader key={cabecalho.id} aria-sort={ordem === 'asc' ? 'ascending' : ordem === 'desc' ? 'descending' : 'none'}>
                    <Button
                      size="xs"
                      variant="plain"
                      minH="8"
                      px={1}
                      gap={1}
                      whiteSpace="nowrap"
                      color={ordem ? 'pastelGreen.fg' : undefined}
                      _hover={{ color: 'fg' }}
                      _focus={{ outline: 'none' }}
                      _focusVisible={{ outline: '2px solid', outlineColor: 'pastelGreen.solid', outlineOffset: '2px' }}
                      onClick={cabecalho.column.getToggleSortingHandler()}
                    >
                      {ajuda ? <InfoTooltip texto={ajuda}>{rotulo}</InfoTooltip> : rotulo}
                      <Icone aria-hidden opacity={ordem ? 1 : 0.4} />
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

      <PaginacaoTabela
        total={totalFiltrado}
        pagina={pageIndex}
        tamanho={pageSize}
        onPagina={(p) => tabela.setPageIndex(p)}
        onTamanho={(t) => tabela.setPageSize(t)}
        item="opções"
      />
    </Stack>
  );
};

export { ImportedOptionsTable };
