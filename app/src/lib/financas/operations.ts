import { parseBR } from '../formatacao/numbers';
// Operações de venda de PUT (aba OPCOES). Os campos ficam como texto, como são digitados.
type Operacao = {
  data: string;
  ativo: string;
  strike: string;
  premio: string;
  custo: string;
  tipo: string;
  multiplicador: string;
  imposto: string;
};

const INITIAL_OPERATIONS: Operacao[] = [
  { data: '2025-07-03', ativo: 'PETRS343', strike: '29.98', premio: '0.63', custo: '0.05', tipo: 'PUT', multiplicador: '200', imposto: '0.85' },
  { data: '2025-09-04', ativo: 'PETRU343', strike: '30.82', premio: '0.93', custo: '0.18', tipo: 'PUT', multiplicador: '200', imposto: '0.85' },
  { data: '2025-10-06', ativo: 'PETRW309', strike: '30.47', premio: '0.79', custo: '0.37', tipo: 'PUT', multiplicador: '200', imposto: '0.85' },
  { data: '2025-12-05', ativo: 'PETRM333', strike: '30.47', premio: '0.70', custo: '0', tipo: 'PUT', multiplicador: '100', imposto: '0.85' },
  { data: '2025-12-05', ativo: 'PETRM336', strike: '30.22', premio: '0.75', custo: '0', tipo: 'PUT', multiplicador: '100', imposto: '0.85' },
];

const numOuNull = (v: string | number | null | undefined): number | null => {
  if (v === '' || v === null || v === undefined) return null;
  const n = typeof v === 'number' ? v : parseBR(v);
  return Number.isNaN(n) ? null : n;
};

type Calculo = { sp: number | null; pos: number | null; posRF: number | null; fin: number | null; finRF: number | null; lote: number | null };

const calculateOperation = (l: Operacao): Calculo => {
  const strike = numOuNull(l.strike);
  const premio = numOuNull(l.premio);
  const custo = numOuNull(l.custo) ?? 0;
  const mult = numOuNull(l.multiplicador);
  const imp = numOuNull(l.imposto);
  const sp = strike !== null && premio !== null ? strike - premio : null;
  const pos = strike && premio !== null ? premio / strike : null;
  const fin = strike && premio !== null ? (premio - custo) / strike : null;
  const lote = premio !== null && mult !== null && imp !== null ? (premio - custo) * mult * imp : null;
  return {
    sp,
    pos,
    posRF: pos === null ? null : pos + PREMISSA_RF_PONTOS,
    fin,
    finRF: fin === null ? null : fin + PREMISSA_RF_PONTOS,
    lote,
  };
};

// Soma por grupo, ignorando linhas sem lote calculado
const agrupar = (itens: { ativo: string; data: string; tipo: string; lote: number }[], chave: (x: { ativo: string; data: string; tipo: string }) => string) => {
  const grupos: Record<string, number> = {};
  itens.forEach((x) => {
    const k = chave(x) || 'Sem informação';
    grupos[k] = (grupos[k] || 0) + x.lote;
  });
  return grupos;
};

export { INITIAL_OPERATIONS, calculateOperation, agrupar };
export type { Operacao, Calculo };

// Premissa em aberto: as colunas "c/ RF" somam 1 ponto percentual ao percentual das opções. A origem do valor não está documentada; ver docs/calculos.md
const PREMISSA_RF_PONTOS = 0.01;

const OPERATIONS_STORAGE_KEY = 'controle-opcoes-v1';
export { OPERATIONS_STORAGE_KEY };
