import { createColumnHelper } from '@tanstack/react-table';
import { formatNumber } from '../../../../lib/formatacao/numbers';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';

const colunas = createColumnHelper<OpcaoImportada>();

const SEM_VALOR = '—';
const naoNulo = (valor: number | null, casas: number) => (valor === null ? SEM_VALOR : formatNumber(valor, casas));

export const COLUNAS = [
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

