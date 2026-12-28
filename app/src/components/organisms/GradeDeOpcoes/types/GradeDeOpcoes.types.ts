import type { OpcaoSelect } from '../../../atoms/Select/types/Select.types';
import type { ColunaDaGrade, LinhaDaGrade } from '../../../../lib/grade/gradeOpcoes';
import { formatNumber, formatPercent } from '../../../../lib/formatacao/numbers';

// Coluna da grade: rótulo como na planilha da B3, valor formatado e alinhamento
export type ColunaExibida = {
  chave: ColunaDaGrade;
  rotulo: string;
  alinhamento: 'start' | 'end';
  formatar: (linha: LinhaDaGrade) => string;
};

const SEM_DADO = '—';
// Data AAAA-MM-DD da brapi para dd/mm/aaaa, como na planilha
const paraDataBr = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const semNulo = (valor: number | null, formatar: (v: number) => string): string => (valor === null ? SEM_DADO : formatar(valor));

// Colunas que a brapi cobre (a planilha tem mais: F.M., Var. (%), IQ, Tit. e Lanç., que a brapi não traz no mesmo formato)
const COLUNAS_DA_GRADE: ColunaExibida[] = [
  { chave: 'ticker', rotulo: 'Ticker', alinhamento: 'start', formatar: (l) => l.ticker },
  { chave: 'vencimento', rotulo: 'Vencimento', alinhamento: 'start', formatar: (l) => l.vencimento },
  { chave: 'diasUteis', rotulo: 'Dias úteis', alinhamento: 'end', formatar: (l) => String(l.diasUteis) },
  { chave: 'tipo', rotulo: 'Tipo', alinhamento: 'start', formatar: (l) => l.tipo },
  { chave: 'estilo', rotulo: 'Mod.', alinhamento: 'start', formatar: (l) => l.estilo },
  { chave: 'strike', rotulo: 'Strike', alinhamento: 'end', formatar: (l) => formatNumber(l.strike, 2) },
  { chave: 'posicao', rotulo: 'A/I/OTM', alinhamento: 'start', formatar: (l) => l.posicao },
  { chave: 'distancia', rotulo: 'Dist. (%) do strike', alinhamento: 'end', formatar: (l) => formatPercent(l.distancia * 100) },
  { chave: 'ultimo', rotulo: 'Último', alinhamento: 'end', formatar: (l) => semNulo(l.ultimo, (v) => formatNumber(v, 2)) },
  { chave: 'dataHora', rotulo: 'Data do último negócio', alinhamento: 'start', formatar: (l) => (l.dataHora ? paraDataBr(l.dataHora) : SEM_DADO) },
  { chave: 'negocios', rotulo: 'Núm. de neg.', alinhamento: 'end', formatar: (l) => semNulo(l.negocios, (v) => String(v)) },
  {
    chave: 'volumeFinanceiro',
    rotulo: 'Vol. financeiro',
    alinhamento: 'end',
    formatar: (l) => semNulo(l.volumeFinanceiro, (v) => formatNumber(v, 2)),
  },
  { chave: 'volatilidade', rotulo: 'Vol. impl. (%)', alinhamento: 'end', formatar: (l) => semNulo(l.volatilidade, (v) => formatNumber(v * 100, 1)) },
  { chave: 'delta', rotulo: 'Delta', alinhamento: 'end', formatar: (l) => semNulo(l.delta, (v) => formatNumber(v, 4)) },
  { chave: 'gama', rotulo: 'Gama', alinhamento: 'end', formatar: (l) => semNulo(l.gama, (v) => formatNumber(v, 4)) },
  { chave: 'vega', rotulo: 'Vega', alinhamento: 'end', formatar: (l) => semNulo(l.vega, (v) => formatNumber(v, 2)) },
  { chave: 'tetaAno', rotulo: 'Theta ($/ano)', alinhamento: 'end', formatar: (l) => semNulo(l.tetaAno, (v) => formatNumber(v, 2)) },
  { chave: 'coberto', rotulo: 'Coberto', alinhamento: 'end', formatar: (l) => semNulo(l.coberto, (v) => String(v)) },
  { chave: 'travado', rotulo: 'Travado', alinhamento: 'end', formatar: (l) => semNulo(l.travado, (v) => String(v)) },
  { chave: 'descoberto', rotulo: 'Descob.', alinhamento: 'end', formatar: (l) => semNulo(l.descoberto, (v) => String(v)) },
];

// Opções dos filtros no cabeçalho da tabela (Mod. e A/I/OTM), no texto da interface
const OPCOES_ESTILO: OpcaoSelect[] = [
  { valor: 'todos', label: 'Todos' },
  { valor: 'A', label: 'A' },
  { valor: 'E', label: 'E' },
];

const OPCOES_POSICAO: OpcaoSelect[] = [
  { valor: 'todas', label: 'Todas' },
  { valor: 'ITM', label: 'ITM' },
  { valor: 'ATM', label: 'ATM' },
  { valor: 'OTM', label: 'OTM' },
];

export { COLUNAS_DA_GRADE, OPCOES_ESTILO, OPCOES_POSICAO };
