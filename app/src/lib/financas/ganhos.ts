import { agrupar, calculateOperation, type Operacao } from './operations';

type Corte = 'ativo' | 'mes' | 'tipo';

// Uma operação com resultado calculado, pronta para os indicadores e os cortes
type ItemDeGanho = { ativo: string; data: string; tipo: string; lote: number; fin: number | null; finRF: number | null };

const media = (valores: number[]): number | null => (valores.length ? valores.reduce((s, v) => s + v, 0) / valores.length : null);

// Operações com lote calculado; as que ainda não têm resultado ficam de fora
const ganhosDasOperacoes = (linhas: Operacao[]): ItemDeGanho[] =>
  linhas.flatMap((l) => {
    const c = calculateOperation(l);
    return c.lote === null ? [] : [{ ativo: l.ativo, data: l.data, tipo: l.tipo, lote: c.lote, fin: c.fin, finRF: c.finRF }];
  });

// Indicadores: total, ganho médio, melhor e pior operação e os percentuais finais médios
const indicadoresDeGanhos = (itens: ItemDeGanho[]) => {
  const ordenado = [...itens].sort((a, b) => b.lote - a.lote);
  const total = itens.reduce((s, x) => s + x.lote, 0);
  return {
    total,
    quantidade: itens.length,
    ganhoMedio: itens.length ? total / itens.length : null,
    melhor: ordenado[0] ?? null,
    pior: ordenado[ordenado.length - 1] ?? null,
    finMedio: media(itens.flatMap((x) => (x.fin === null ? [] : [x.fin]))),
    finMedioRF: media(itens.flatMap((x) => (x.finRF === null ? [] : [x.finRF]))),
  };
};

const SEM_DATA = 'Sem informação';

// Mês em rótulo legível (mm/aaaa) a partir de aaaa-mm; a chave "Sem informação" fica como está
const rotuloDoMes = (chave: string): string => (chave === SEM_DATA ? chave : `${chave.slice(5, 7)}/${chave.slice(0, 4)}`);

// Ordem dos meses: sem data primeiro, depois do mais antigo ao mais recente
const ordemDoMes = (chave: string): string => (chave === SEM_DATA ? '' : chave);

// Ganhos somados por ativo (do maior para o menor), por mês (em ordem) ou por tipo
const ganhosPorCorte = (itens: ItemDeGanho[], corte: Corte): [string, number][] => {
  if (corte === 'ativo') return Object.entries(agrupar(itens, (x) => x.ativo)).sort((a, b) => b[1] - a[1]);
  if (corte === 'tipo') return Object.entries(agrupar(itens, (x) => x.tipo));
  const porMes = agrupar(itens, (x) => (x.data ? x.data.slice(0, 7) : ''));
  return Object.keys(porMes)
    .sort((a, b) => ordemDoMes(a).localeCompare(ordemDoMes(b)))
    .map((chave) => [rotuloDoMes(chave), porMes[chave]] as [string, number]);
};

export { ganhosDasOperacoes, indicadoresDeGanhos, ganhosPorCorte };
export type { Corte, ItemDeGanho };
