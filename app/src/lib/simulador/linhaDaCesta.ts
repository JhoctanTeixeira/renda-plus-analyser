import { parseBR } from '../formatacao/numbers';
import { position } from '../financas/position';
import { acharOpcao, type OpcaoImportada } from '../planilha/planilhaOpcoes';
import type { ParamsPerna, SavedLeg } from './simulator';

// Linha da tabela da cesta: fluxo de entrada e gregas já com o lado e a quantidade, mais a volatilidade usada
export type LinhaDaCesta = { total: number; delta: number; gama: number; teta: number; tetaPct: number | null; vega: number; volUsada: number };

// Último negócio da mesma opção na planilha importada: preço, volatilidade implícita (decimal) e data
export type NegocioDaOpcao = { preco: number | null; vol: number | null; data: string | null };

// Totais da tabela: soma das linhas. O theta em percentual não é somado, porque não tem base comum entre as opções
export type TotalDaCesta = Pick<LinhaDaCesta, 'total' | 'delta' | 'gama' | 'teta' | 'vega'>;

// Linha de uma opção no preço S. A venda recebe o prêmio (total positivo) e a compra paga (total negativo).
// Theta em percentual é o theta da posição sobre o valor de entrada da posição, como na corretora.
const linhaDaPerna = (pp: ParamsPerna, S: number): LinhaDaCesta => {
  const q = position({ tipo: pp.tipo, signed: pp.signed, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, S, pp.vol, pp.du);
  const base = pp.entrada * pp.qtd;
  return {
    total: -pp.signed * base,
    delta: q.delta,
    gama: q.gama,
    teta: q.teta,
    tetaPct: base > 0 ? (q.teta / base) * 100 : null,
    vega: q.vega,
    volUsada: pp.vol,
  };
};

// Soma das linhas da cesta
const totalDaCesta = (linhas: LinhaDaCesta[]): TotalDaCesta =>
  linhas.reduce<TotalDaCesta>(
    (soma, linha) => ({
      total: soma.total + linha.total,
      delta: soma.delta + linha.delta,
      gama: soma.gama + linha.gama,
      teta: soma.teta + linha.teta,
      vega: soma.vega + linha.vega,
    }),
    { total: 0, delta: 0, gama: 0, teta: 0, vega: 0 },
  );

// Último negócio da opção da cesta na planilha importada, quando ela corresponde a uma opção importada
const negocioDaOpcao = (g: SavedLeg, opcoes: OpcaoImportada[]): NegocioDaOpcao | null => {
  const opcao = acharOpcao(opcoes, { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc });
  return opcao ? { preco: opcao.premio, vol: opcao.volImplicita, data: opcao.dataUltimoNegocio } : null;
};

// Código da opção (ticker) quando ela corresponde a uma opção importada; sem correspondência, null
const codigoDaOpcao = (g: SavedLeg, opcoes: OpcaoImportada[]): string | null =>
  acharOpcao(opcoes, { tipo: g.tipo, strike: parseBR(g.strike), venc: g.venc })?.ticker ?? null;

export { linhaDaPerna, totalDaCesta, negocioDaOpcao, codigoDaOpcao };
