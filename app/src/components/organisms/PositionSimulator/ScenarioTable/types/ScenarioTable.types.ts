
export type LinhaDaTabela = { chave: number; texto: string; plHoje: number; plVencimento: number };

export type ScenarioTableProps = {
  titulo: string;
  primeiraColuna: { titulo: string; ajuda: string };
  linhas: LinhaDaTabela[];
};

// Textos de ajuda da tela
export const AJUDA_COLUNAS = {
  plHoje: 'Resultado da posição hoje, com o prazo que ainda falta até o vencimento.',
  noVencimento: 'Resultado da posição no vencimento, sem tempo restante.',
};
