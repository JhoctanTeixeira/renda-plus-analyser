import { createColumnHelper } from '@tanstack/react-table';
import { formatNumber, formatPercent } from '../../../../lib/formatacao/numbers';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';

const colunas = createColumnHelper<OpcaoImportada>();

const SEM_VALOR = '—';
const naoNulo = (valor: number | null, casas: number) => (valor === null ? SEM_VALOR : formatNumber(valor, casas));
// Fração (0,3244) mostrada como percentual (32,44%)
const percentualNulo = (valor: number | null | undefined) => (valor === null || valor === undefined ? SEM_VALOR : formatPercent(valor * 100));
const semNulo = (valor: string | number | null | undefined) => (valor === null || valor === undefined ? SEM_VALOR : String(valor));

// Explicação das colunas com nome técnico, mostrada ao passar o mouse ou tocar no cabeçalho
export const AJUDA_COLUNAS: Partial<Record<string, string>> = {
  volImplicita: 'Volatilidade implícita: a volatilidade embutida no preço da opção, em percentual ao ano.',
  premioPercentual: 'Prêmio dividido pelo preço do ativo, em percentual.',
  distancia: 'Distância do strike ao preço atual do ativo: (strike − preço) ÷ preço. Negativo: o strike está abaixo do preço.',
  delta: 'Sensibilidade da opção ao preço do ativo: quanto o prêmio varia para cada R$ 1 de variação.',
  gamma: 'Variação do delta quando o preço do ativo se move.',
  thetaDolar: 'Quanto a opção perde de valor por dia, em reais.',
  thetaPercentual: 'Quanto a opção perde de valor por dia, em percentual.',
  vega: 'Sensibilidade da opção à volatilidade implícita.',
};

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
    header: 'Vol. implícita',
    cell: (info) => naoNulo(info.getValue() === null ? null : info.getValue()! * 100, 1),
  }),
  colunas.accessor('negocios', { header: 'Negócios', cell: (info) => info.getValue() ?? SEM_VALOR }),
  colunas.accessor('dataUltimoNegocio', { header: 'Último negócio', cell: (info) => info.getValue() ?? SEM_VALOR }),
  colunas.accessor('precoAcao', { header: 'Preço ação', cell: (info) => naoNulo(info.getValue(), 2) }),
  colunas.accessor('distancia', { header: 'Distância', cell: (info) => percentualNulo(info.getValue()) }),
  colunas.accessor('vencimento', { header: 'Vencimento', cell: (info) => semNulo(info.getValue()) }),
  colunas.accessor('diasVencimento', { header: 'Dias venc.', cell: (info) => semNulo(info.getValue()) }),
  colunas.accessor('premioPercentual', { header: 'Prêmio %', cell: (info) => percentualNulo(info.getValue()) }),
  colunas.accessor('diasAtras', { header: 'Dias atrás', cell: (info) => semNulo(info.getValue()) }),
  colunas.accessor('volumeTotal', { header: 'Volume', cell: (info) => naoNulo(info.getValue() ?? null, 0) }),
  // Colunas que só o formato da B3 traz, com os nomes da planilha
  colunas.accessor('fm', { header: 'F.M.', cell: (info) => semNulo(info.getValue()) }),
  colunas.accessor('modelo', { header: 'Mod.', cell: (info) => semNulo(info.getValue()) }),
  colunas.accessor('variacao', { header: 'Var. (%)', cell: (info) => percentualNulo(info.getValue()) }),
  colunas.accessor('delta', { header: 'Delta', cell: (info) => naoNulo(info.getValue() ?? null, 4) }),
  colunas.accessor('gamma', { header: 'Gamma', cell: (info) => naoNulo(info.getValue() ?? null, 4) }),
  colunas.accessor('thetaDolar', { header: 'Theta ($)', cell: (info) => naoNulo(info.getValue() ?? null, 4) }),
  colunas.accessor('thetaPercentual', { header: 'Theta (%)', cell: (info) => percentualNulo(info.getValue()) }),
  colunas.accessor('vega', { header: 'Vega', cell: (info) => naoNulo(info.getValue() ?? null, 4) }),
  colunas.accessor('iq', { header: 'IQ', cell: (info) => naoNulo(info.getValue() ?? null, 2) }),
  colunas.accessor('coberto', { header: 'Coberto', cell: (info) => naoNulo(info.getValue() ?? null, 0) }),
  colunas.accessor('travado', { header: 'Travado', cell: (info) => naoNulo(info.getValue() ?? null, 0) }),
  colunas.accessor('descoberto', { header: 'Descob.', cell: (info) => naoNulo(info.getValue() ?? null, 0) }),
  colunas.accessor('titulares', { header: 'Tit.', cell: (info) => naoNulo(info.getValue() ?? null, 0) }),
  colunas.accessor('lancadores', { header: 'Lanç.', cell: (info) => naoNulo(info.getValue() ?? null, 0) }),
];

