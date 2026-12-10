// Mensagem de erro de uma consulta, ou null quando não há erro
export const erroDaConsulta = (erro: unknown): string | null =>
  erro instanceof Error ? erro.message : erro ? String(erro) : null;
