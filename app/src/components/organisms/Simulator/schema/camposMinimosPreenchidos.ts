// Campos mínimos para calcular a posição: cotação do ativo e quantidade. Sem eles, o simulador não mostra resultado.
export const camposMinimosPreenchidos = (cotacao: string, qtd: string): boolean =>
  cotacao.trim() !== '' && qtd.trim() !== '';
