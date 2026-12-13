import { CATALOGO_INDICADORES, type CategoriaIndicador, type DefinicaoIndicador } from './catalogo';

export type GrupoDeIndicadores = { categoria: CategoriaIndicador; itens: DefinicaoIndicador[] };

// Texto sem acento e em minúsculas, para a busca não depender de como o termo foi digitado
const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

// Indicadores cujo nome contém o termo digitado; termo vazio devolve todos
export const filtrarIndicadores = (termo: string, definicoes: DefinicaoIndicador[] = CATALOGO_INDICADORES): DefinicaoIndicador[] => {
  const buscado = normalizar(termo.trim());
  if (!buscado) return definicoes;
  return definicoes.filter((definicao) => normalizar(definicao.nome).includes(buscado));
};

// Separa os indicadores por categoria, na ordem dada, sem grupos vazios
export const agruparPorCategoria = (definicoes: DefinicaoIndicador[], ordem: CategoriaIndicador[]): GrupoDeIndicadores[] =>
  ordem
    .map((categoria) => ({ categoria, itens: definicoes.filter((definicao) => definicao.categoria === categoria) }))
    .filter((grupo) => grupo.itens.length > 0);
