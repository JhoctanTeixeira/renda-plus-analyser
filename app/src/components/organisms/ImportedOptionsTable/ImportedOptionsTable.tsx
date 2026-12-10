import { useState } from 'react';
import { Button, Flex, Stack, Table, Text } from '@chakra-ui/react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type SortingState,
} from '@tanstack/react-table';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { Select } from '../../atoms/Select/Select';
import { TextField } from '../../atoms/TextField/TextField';
import { formatNumber } from '../../../utils/numbers';
import type { OpcaoImportada } from '../../../lib/planilha/planilhaOpcoes';

type Props = {
  opcoes: OpcaoImportada[];
};

const colunas = createColumnHelper<OpcaoImportada>();

const SEM_VALOR = '—';
const naoNulo = (valor: number | null, casas: number) => (valor === null ? SEM_VALOR : formatNumber(valor, casas));

const COLUNAS = [
  colunas.accessor('ticker', { header: 'Código', filterFn: 'includesString' }),
  colunas.accessor('tipo', {
    header: 'Tipo',
    filterFn: 'equals',
    cell: (info) => (info.getValue() === 'put' ? 'PUT' : 'CALL'),
  }),
  colunas.accessor('mes', {
    header: 'Mês',
    cell: (info) => String(info.getValue()).padStart(2, '0'),
  }),
  colunas.accessor('strike', { header: 'Strike', cell: (info) => formatNumber(info.getValue(), 2) }),
  colunas.accessor('situacao', {
    header: 'Situação',
    filterFn: 'equals',
    cell: (info) => info.getValue() ?? SEM_VALOR,
  }),
  colunas.accessor('premio', { header: 'Prêmio', cell: (info) => naoNulo(info.getValue(), 2) }),
  colunas.accessor('volImplicita', {
    header: 'Vol. implícita (%)',
    cell: (info) => naoNulo(info.getValue() === null ? null : info.getValue()! * 100, 1),
  }),
  colunas.accessor('negocios', { header: 'Negócios', cell: (info) => info.getValue() ?? SEM_VALOR }),
  colunas.accessor('dataUltimoNegocio', { header: 'Último negócio', cell: (info) => info.getValue() ?? SEM_VALOR }),
];

// Opções da planilha importada, com ordenação ao clicar no cabeçalho e filtros por código, tipo e situação
const ImportedOptionsTable = ({ opcoes }: Props) => {
  const [ordenacao, setOrdenacao] = useState<SortingState>([{ id: 'strike', desc: false }]);
  const [filtros, setFiltros] = useState<ColumnFiltersState>([]);

  // O TanStack Table devolve funções que o React Compiler não consegue memorizar com segurança; aqui isso é aceito de propósito
  // oxlint-disable-next-line react/incompatible-library
  const tabela = useReactTable({
    data: opcoes,
    columns: COLUNAS,
    state: { sorting: ordenacao, columnFilters: filtros },
    onSortingChange: setOrdenacao,
    enableSortingRemoval: false,
    onColumnFiltersChange: setFiltros,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const valorDoFiltro = (id: string) => (filtros.find((f) => f.id === id)?.value as string | undefined) ?? '';
  const definirFiltro = (id: string, valor: string) =>
    setFiltros((atuais) => {
      const semEste = atuais.filter((f) => f.id !== id);
      return valor ? [...semEste, { id, value: valor }] : semEste;
    });

  const linhas = tabela.getRowModel().rows;

  return (
    <Stack gap={3}>
      <Flex gap={3} wrap="wrap" align="flex-end">
        <TextField
          label="Buscar código"
          valor={valorDoFiltro('ticker')}
          onChange={(v) => definirFiltro('ticker', v)}
          modo="text"
          placeholder="ex.: PETRA"
        />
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
        <Text fontSize="sm" color="fg.muted">{linhas.length} de {opcoes.length} opções</Text>
      </Flex>

      <DataTable>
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
              <Table.Cell colSpan={COLUNAS.length}>Nenhuma opção com esses filtros.</Table.Cell>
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
