import { useState } from 'react';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type SortingState,
} from '@tanstack/react-table';
import type { ImportedOptionsTableProps } from '../types/ImportedOptionsTable.types';
import { COLUNAS } from '../utils/colunasOpcoes';

// Tabela das opções importadas: ordenação, filtros e linhas visíveis
const useTabelaOpcoes = ({ opcoes }: ImportedOptionsTableProps) => {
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

  return { tabela, valorDoFiltro, definirFiltro, linhas };
};

export { useTabelaOpcoes };
