import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import { formatNumber, parseBR } from '../formatacao/numbers';
import { curvasDaCesta, paramsDaCesta, type PontoDaCurva } from './cesta';
import { bs } from '../financas/blackScholes';
import { diasDoVencimento } from './vencimentos';
import { estadoDaOpcao, type OpcaoImportada } from '../planilha/planilhaOpcoes';
import type { ParamsPerna, PricingParams, SavedLeg } from './simulator';

// Trava de baixa de PUT (bull put spread): venda de uma PUT protegida pela compra de outra PUT de strike menor, no mesmo vencimento.
// A venda é a primeira opção da cesta; a compra só escolhe strike, preço de entrada e volatilidade, e herda vencimento e quantidade da venda.

export type PernaTrava = {
  strike: number;
  premio: number;
  quantidade: number;
};

export type ResultadoTrava = {
  creditoLiquido: number;
  largura: number;
  perdaMaxima: number;
  breakeven: number;
};

// Campos da perna comprada que o usuário escolhe
export type PernaCompraTrava = {
  strike: string;
  entrada: string;
  vol: string;
};

// De onde veio a perna comprada mostrada na tela
export type OrigemPernaCompra = 'manual' | 'importada' | 'regra' | 'padrao';

// Exemplo inicial da compra: strike 35,00 e prêmio 0,25 (valores ilustrativos)
export const PERNA_COMPRA_PADRAO: PernaCompraTrava = { strike: '35,00', entrada: '0,25', vol: '' };

// Mesmo vencimento: o strike da compra precisa ser menor que o da venda, e o crédito líquido, positivo
const travaValida = (venda: PernaTrava, compra: PernaTrava): boolean => {
  const creditoLiquido = venda.premio - compra.premio;
  return (
    compra.strike < venda.strike &&
    creditoLiquido > 0 &&
    Number.isInteger(venda.quantidade) &&
    venda.quantidade > 0 &&
    venda.quantidade === compra.quantidade
  );
};

// Números da trava, ou null quando as pernas não formam uma trava válida
export const calcularTrava = (venda: PernaTrava, compra: PernaTrava): ResultadoTrava | null => {
  if (!travaValida(venda, compra)) return null;
  const creditoLiquido = venda.premio - compra.premio;
  const largura = venda.strike - compra.strike;
  return {
    creditoLiquido,
    largura,
    perdaMaxima: (largura - creditoLiquido) * venda.quantidade,
    breakeven: venda.strike - creditoLiquido,
  };
};

// As duas pernas, na ordem [venda, compra]: a compra herda lado put, vencimento e quantidade da venda
export const montarTrava = (venda: SavedLeg, compra: PernaCompraTrava): SavedLeg[] => [
  venda,
  { cv: 'compra', qtd: venda.qtd, tipo: 'put', venc: venda.venc, strike: compra.strike, entrada: compra.entrada, vol: compra.vol },
];

// Campos de uma perna da trava, lidos como número
export const pernaTravaDe = (perna: SavedLeg): PernaTrava => ({
  strike: parseBR(perna.strike),
  premio: parseBR(perna.entrada),
  quantidade: parseBR(perna.qtd),
});

// Parâmetros das duas pernas, na ordem [venda, compra]
export const paramsDaTrava = (
  pernas: SavedLeg[],
  p: Pick<PricingParams, 'S' | 'r'>,
  opcoes: OpcaoImportada[],
  analises: AnaliseDaSerie[] = [],
): [ParamsPerna, ParamsPerna] => {
  const [venda, compra] = paramsDaCesta(pernas, p, opcoes, analises);
  return [venda, compra];
};

// Curvas da trava: cada perna à parte e a soma, hoje e no vencimento, de 60% a 140% do preço da ação
export type CurvasDaTrava = { vendaHoje: PontoDaCurva[]; compraHoje: PontoDaCurva[]; totalHoje: PontoDaCurva[]; totalVencimento: PontoDaCurva[] };

export const curvasDaTrava = (params: [ParamsPerna, ParamsPerna], precoAtual: number, passos = 80): CurvasDaTrava => {
  const [venda, compra] = params;
  const curvaVenda = curvasDaCesta([venda], precoAtual, passos);
  const curvaCompra = curvasDaCesta([compra], precoAtual, passos);
  const total = curvasDaCesta(params, precoAtual, passos);
  return { vendaHoje: curvaVenda.hoje, compraHoje: curvaCompra.hoje, totalHoje: total.hoje, totalVencimento: total.vencimento };
};

// Campos da perna comprada a partir de uma opção importada
export const pernaCompraDaOpcao = (opcao: OpcaoImportada): PernaCompraTrava => {
  const campos = estadoDaOpcao(opcao);
  return { strike: formatNumber(opcao.strike, 2), entrada: campos.entrada ?? '', vol: campos.vol ?? '' };
};

// Identifica a venda pela opção (strike e vencimento): quando ela muda, a compra digitada deixa de valer
export const chaveDaVendaTrava = (venda: SavedLeg | null): string => (venda ? `${venda.strike}|${venda.venc}` : '');

// Equilíbrio da venda: strike menos o prêmio recebido. É o preço abaixo do qual a venda começa a dar prejuízo.
export const equilibrioDaVenda = (venda: SavedLeg): number => parseBR(venda.strike) - parseBR(venda.entrada);

// Strike da lista mais perto do alvo
const maisProximoDe = (lista: number[], alvo: number): number =>
  lista.reduce((melhor, strike) => (Math.abs(strike - alvo) < Math.abs(melhor - alvo) ? strike : melhor));

// Compra sugerida pelas opções importadas: PUT do mesmo vencimento da venda, com strike mais próximo do equilíbrio da venda
// e prêmio menor que o da venda (crédito positivo). Devolve null quando não há opção assim.
export const sugerirCompraImportada = (opcoes: OpcaoImportada[], venda: SavedLeg): PernaCompraTrava | null => {
  const strikeVenda = parseBR(venda.strike);
  const premioVenda = parseBR(venda.entrada);
  const candidatas = opcoes.filter(
    (o) => o.tipo === 'put' && o.vencimento === venda.venc && (o.premio ?? 0) > 0 && o.strike < strikeVenda && (o.premio ?? 0) < premioVenda,
  );
  if (candidatas.length === 0) return null;
  const strikeCompra = maisProximoDe(
    candidatas.map((o) => o.strike),
    equilibrioDaVenda(venda),
  );
  const compra = candidatas.find((o) => o.strike === strikeCompra);
  return compra ? pernaCompraDaOpcao(compra) : null;
};

// Volatilidade do exemplo sem opções importadas: a mesma do exemplo da simulação (32%), para o prêmio e o cálculo baterem
const VOLATILIDADE_EXEMPLO = '32';

// Compra sem opções importadas: strike mais próximo do equilíbrio da venda, com prêmio do modelo e a volatilidade do exemplo.
// Devolve null quando não há strike abaixo da venda.
export const sugerirCompraPelaRegra = (strikes: number[], S: number, r: number, venda: SavedLeg): PernaCompraTrava | null => {
  const strikeVenda = parseBR(venda.strike);
  const abaixoDaVenda = strikes.filter((k) => k < strikeVenda);
  if (abaixoDaVenda.length === 0) return null;
  const strikeCompra = maisProximoDe(abaixoDaVenda, equilibrioDaVenda(venda));
  const T = diasDoVencimento(venda.venc) / 252;
  const premio = bs('put', S, strikeCompra, T, parseBR(VOLATILIDADE_EXEMPLO) / 100, r).preco;
  return { strike: formatNumber(strikeCompra, 2), entrada: formatNumber(premio, 2), vol: VOLATILIDADE_EXEMPLO };
};
