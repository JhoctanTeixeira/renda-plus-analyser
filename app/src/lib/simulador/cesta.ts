import { formatNumber, parseBR } from '../formatacao/numbers';
import { position } from '../financas/position';
import { acharOpcao, estadoDaOpcao, mensagemDaOpcao, mesDoVencimento, type OpcaoImportada } from '../planilha/planilhaOpcoes';
import { paramsPerna, type ParamsPerna, type PricingParams, type SavedLeg } from './simulator';
import { strikeSugerido } from './strikes';
import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import { volDaBrapi } from './volatilidadeBrapi';

// Opção nova da cesta, com valores de exemplo
const PERNA_NOVA: SavedLeg = { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '' };

// Opção nova com o strike sugerido para a cotação (o mais próximo de R$ 2,00 abaixo dela), entre os strikes disponíveis
const novaPernaParaCotacao = (S: number, strikesDisponiveis: number[]): SavedLeg =>
  S > 0 && strikesDisponiveis.length > 0 ? { ...PERNA_NOVA, strike: formatNumber(strikeSugerido(strikesDisponiveis, S), 2) } : PERNA_NOVA;

// Texto de uma opção importada no seletor: código, tipo, strike e vencimento
const rotuloDaOpcao = (o: OpcaoImportada): string =>
  `${o.ticker} · ${o.tipo.toUpperCase()} · strike ${formatNumber(o.strike, 2)} · ${mesDoVencimento(o.mes) ?? 'sem vencimento'}`;

// Posição da opção importada que corresponde à opção da cesta, ou -1 se não houver
const indiceDaOpcao = (g: SavedLeg, opcoes: OpcaoImportada[]): number => {
  const opcao = acharOpcao(opcoes, { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc });
  return opcao ? opcoes.indexOf(opcao) : -1;
};

// Campos da opção preenchidos a partir da opção importada; a quantidade e o lado continuam com o usuário
const pernaDaOpcao = (g: SavedLeg, o: OpcaoImportada): SavedLeg => {
  const campos = estadoDaOpcao(o);
  return {
    ...g,
    tipo: o.tipo,
    strike: formatNumber(o.strike, 2),
    venc: campos.venc ?? g.venc,
    entrada: campos.entrada ?? '',
    vol: campos.vol,
  };
};

// Ao mudar strike, vencimento ou tipo, a opção pega o prêmio e a volatilidade da planilha quando ela existe; sem ela, a volatilidade digitada some
// Devolve também a mensagem sobre a planilha, ou null quando a mudança não toca na opção
const aplicarAlteracaoPerna = (g: SavedLeg, parcial: Partial<SavedLeg>, opcoes: OpcaoImportada[]): { perna: SavedLeg; mensagem: string | null } => {
  const perna = { ...g, ...parcial };
  const mudouOpcao = parcial.strike !== undefined || parcial.venc !== undefined || parcial.tipo !== undefined;
  if (!mudouOpcao || opcoes.length === 0) return { perna, mensagem: null };
  const opcao = acharOpcao(opcoes, { tipo: perna.tipo, strike: parseBR(perna.strike), venc: perna.venc });
  if (!opcao) {
    return {
      perna: { ...perna, vol: '' },
      mensagem: `Strike ${formatNumber(parseBR(perna.strike), 2)} com vencimento ${perna.venc} não está na planilha importada.`,
    };
  }
  return { perna: pernaDaOpcao(perna, opcao), mensagem: mensagemDaOpcao(opcao) };
};

// Volatilidade implícita da mesma opção na planilha, quando a opção da cesta corresponde a uma importada
const volDaPlanilha = (g: SavedLeg, opcoes: OpcaoImportada[]): number | null =>
  acharOpcao(opcoes, { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc })?.volImplicita ?? null;

// Volatilidade de referência da perna sem digitação: a da brapi (PETR4) e, se não houver, a da planilha importada
const volDeReferencia = (g: SavedLeg, opcoes: OpcaoImportada[], analises: AnaliseDaSerie[]): number | null =>
  volDaBrapi(g, analises) ?? volDaPlanilha(g, opcoes);

// Preço de entrada vazio usa o prêmio da mesma opção na planilha importada
const pernaComPremio = (g: SavedLeg, opcoes: OpcaoImportada[]): SavedLeg => {
  if (String(g.entrada).trim() !== '') return g;
  const premio = acharOpcao(opcoes, { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc })?.premio;
  return premio != null ? { ...g, entrada: formatNumber(premio, 2) } : g;
};

// Parâmetros de cada opção da cesta, com o prêmio e a volatilidade da planilha quando houver
// Cotação e taxa são o que as pernas usam; a posição (quantidade, strike) não entra aqui
const paramsDaCesta = (
  pernas: SavedLeg[],
  p: Pick<PricingParams, 'S' | 'r'>,
  opcoes: OpcaoImportada[],
  analises: AnaliseDaSerie[] = [],
): ParamsPerna[] => pernas.map((g) => paramsPerna(pernaComPremio(g, opcoes), p.S, p.r, volDeReferencia(g, opcoes, analises)));

// Resultado de uma opção da cesta no preço S, com os dias úteis informados
const resultadoDaOpcao = (pp: ParamsPerna, S: number, dias: number): number =>
  position({ tipo: pp.tipo, signed: pp.signed, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, S, pp.vol, dias).pl;

// Soma das opções da cesta no preço S; os dias úteis de cada opção vêm de `diasDe`
const somaDaCesta = (params: ParamsPerna[], S: number, diasDe: (pp: ParamsPerna) => number): number =>
  params.reduce((soma, pp) => soma + resultadoDaOpcao(pp, S, diasDe(pp)), 0);

type PontoDaCurva = { S: number; v: number };

// Curvas da cesta hoje e no vencimento, de 60% a 140% do preço atual da ação, em 80 passos
const curvasDaCesta = (params: ParamsPerna[], precoAtual: number, passos = 80): { hoje: PontoDaCurva[]; vencimento: PontoDaCurva[] } => {
  const minS = precoAtual * 0.6;
  const maxS = precoAtual * 1.4;
  const grade = Array.from({ length: passos + 1 }, (_, i) => minS + ((maxS - minS) * i) / passos);
  return {
    hoje: grade.map((S) => ({ S, v: somaDaCesta(params, S, (pp) => pp.du) })),
    vencimento: grade.map((S) => ({ S, v: somaDaCesta(params, S, () => 0) })),
  };
};

export {
  PERNA_NOVA,
  novaPernaParaCotacao,
  rotuloDaOpcao,
  indiceDaOpcao,
  pernaDaOpcao,
  aplicarAlteracaoPerna,
  volDaPlanilha,
  volDeReferencia,
  pernaComPremio,
  paramsDaCesta,
  resultadoDaOpcao,
  somaDaCesta,
  curvasDaCesta,
};
export type { PontoDaCurva };
