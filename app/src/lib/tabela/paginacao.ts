// Tamanhos de página oferecidos na tabela de opções
export const TAMANHOS_DE_PAGINA = [10, 20, 50, 100];
export const TAMANHO_PADRAO_DE_PAGINA = 20;

// Faixa de linhas mostrada na página (numeração a partir de 1). Sem linhas, a faixa é 0 a 0.
export const faixaDaPagina = (pagina: number, tamanho: number, total: number) => {
  if (total <= 0) return { inicio: 0, fim: 0 };
  const inicio = pagina * tamanho + 1;
  const fim = Math.min((pagina + 1) * tamanho, total);
  return { inicio, fim };
};

// Quantas páginas existem; uma tabela vazia ainda tem a página 1
export const totalDePaginas = (total: number, tamanho: number) => Math.max(1, Math.ceil(total / tamanho));
