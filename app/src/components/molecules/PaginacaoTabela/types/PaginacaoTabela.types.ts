export type PaginacaoTabelaProps = {
  // Total de linhas depois dos filtros
  total: number;
  // Página atual, a partir de 0
  pagina: number;
  tamanho: number;
  onPagina: (pagina: number) => void;
  onTamanho: (tamanho: number) => void;
  // Nome no plural do que está sendo paginado, ex.: "opções"
  item: string;
};
