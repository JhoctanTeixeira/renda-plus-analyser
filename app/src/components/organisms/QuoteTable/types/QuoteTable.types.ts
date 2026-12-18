import type { ReactNode } from 'react';
import type { LinhaCotacao } from '../../../../lib/simulador/cotacaoOpcao';

// Gregas da opção, por unidade (como na corretora); no rodapé, somadas pela quantidade
export type QuoteTableGregas = { delta: number; gama: number; tetaDia: number; vega: number };

export type QuoteTableLinha = {
  chave: string;
  linha: LinhaCotacao;
  // Fluxo do preço de entrada da opção (venda positivo, compra negativo)
  total: number;
  gregas: QuoteTableGregas;
};

// Colunas de operação antes da cotação (C/V, quantidade, tipo, vencimento, strike, código e preço de entrada)
export type QuoteTableOperacao = {
  colunas: string[];
  celulas: (indice: number) => ReactNode;
};

export type QuoteTableTotais = Pick<QuoteTableGregas, 'delta' | 'gama' | 'tetaDia'> & { total: number };

// Grupos opcionais da cotação: começam ocultos e o usuário os mostra pelos checkboxes
export type GruposVisiveis = { ultimoNegocio: boolean; volatilidadeEGregas: boolean };

export type QuoteTableProps = {
  linhas: QuoteTableLinha[];
  gruposVisiveis: GruposVisiveis;
  operacao: QuoteTableOperacao;
  totais: QuoteTableTotais;
  // Ação da linha (remover), na primeira coluna
  acoes: (indice: number) => ReactNode;
  // Ação do cabeçalho da primeira coluna (adicionar)
  acoesCabecalho: ReactNode;
};

export const SEM_VALOR = '—';

export const AJUDA = {
  precoSimulado: 'Preço teórico de hoje pelo modelo Black-Scholes, arredondado para centavos.',
  totalSimulado: 'Preço de entrada multiplicado pela quantidade. Venda positivo, compra negativo: o total soma o fluxo de entrada da cesta.',
  precoUltimo: 'Prêmio do último negócio, na planilha importada.',
  volUltimo: 'Volatilidade implícita que o prêmio do último negócio indica, com o preço do ativo e os juros do simulador.',
  dataUltimo: 'Data e hora do último negócio, na planilha importada.',
  volUsada: 'Volatilidade usada no cálculo: a digitada, a da planilha ou a implícita do prêmio de entrada.',
  delta: 'Variação do preço da opção para cada R$ 1 de variação do ativo. Na venda, o sinal é invertido.',
  gama: 'Variação do delta para cada R$ 1 de variação do ativo.',
  tetaDia: 'Quanto a opção perde de valor por dia útil, em R$ por opção. Positivo na venda: o tempo trabalha a favor de quem vendeu.',
  tetaPct: 'A mesma perda por dia útil, em percentual do preço simulado.',
  vega: 'Variação do preço para cada 1,00 (100 pontos percentuais) de volatilidade. Na venda, o sinal é invertido.',
};
