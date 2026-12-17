import type { ReactNode } from 'react';
import type { LinhaCotacao } from '../../../../lib/simulador/cotacaoOpcao';

// Gregas mostradas na linha: da opção, ou da posição (já multiplicadas pela quantidade) na cesta
export type QuoteTableGregas = { delta: number; gama: number; tetaDia: number; vega: number };

export type QuoteTableLinha = {
  chave: string;
  linha: LinhaCotacao;
  // Total da coluna "Simulado": da posição na visão única, do fluxo de entrada por opção na cesta
  total: number;
  gregas: QuoteTableGregas;
};

// Colunas de operação antes da cotação (ex.: código, C/V e quantidade na cesta), com as células de cada linha
export type QuoteTableOperacao = {
  colunas: string[];
  celulas: (indice: number) => ReactNode;
};

export type QuoteTableTotais = Pick<QuoteTableGregas, 'delta' | 'gama' | 'tetaDia'> & { total: number };

export type QuoteTableProps = {
  linhas: QuoteTableLinha[];
  operacao?: QuoteTableOperacao;
  totais?: QuoteTableTotais;
  // Ações da linha (ex.: remover), na última coluna
  acoes?: (indice: number) => ReactNode;
};

export const SEM_VALOR = '—';

export const AJUDA = {
  codigo: 'Código da opção na B3. A letra da série indica o tipo (call ou put) e o mês de vencimento.',
  situacao: 'ITM: strike dentro do dinheiro. ATM: strike no dinheiro. OTM: strike fora do dinheiro. Vem da planilha importada.',
  precoSimulado: 'Preço teórico de hoje pelo modelo Black-Scholes, arredondado para centavos.',
  totalSimulado: 'Preço simulado multiplicado pela quantidade da posição. Na cesta, é o fluxo do preço de entrada: venda positivo, compra negativo.',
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
