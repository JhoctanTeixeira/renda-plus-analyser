import { parseBR } from '../formatacao/numbers';
import { acharOpcao, type OpcaoImportada } from '../planilha/planilhaOpcoes';
import { cotacaoDaOpcao, type LinhaCotacao } from './cotacaoOpcao';
import { pernaComPremio, volDeReferencia } from './cesta';
import { simboloDaBrapi } from './volatilidadeBrapi';
import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import { paramsPerna, type PricingParams, type SavedLeg } from './simulator';

// Uma opção da cesta na tabela: a linha da cotação e as gregas por opção, como na corretora.
// O total é o fluxo do preço de entrada da posição (venda positivo, compra negativo)
export type LinhaDaCesta = {
  linha: LinhaCotacao;
  qtd: number;
  total: number;
  delta: number;
  gama: number;
  tetaDia: number;
  vega: number;
};

// Totais do rodapé: total do fluxo e delta, gama e theta somados pela quantidade de cada opção
export type TotaisDaCesta = Pick<LinhaDaCesta, 'total' | 'delta' | 'gama' | 'tetaDia'>;

// Opção importada que corresponde à opção da cesta, ou null se ela foi digitada à mão
const opcaoImportadaDaPerna = (g: SavedLeg, opcoes: OpcaoImportada[]): OpcaoImportada | null => {
  const strike = parseBR(String(g.strike));
  return acharOpcao(opcoes, { tipo: g.tipo, strike, venc: g.venc }) ?? null;
};

// Ticker da opção da cesta (planilha ou brapi), ou null quando ela é digitada à mão
export const codigoDaOpcao = (g: SavedLeg, opcoes: OpcaoImportada[], analises: AnaliseDaSerie[] = []): string | null =>
  opcaoImportadaDaPerna(g, opcoes)?.ticker ?? simboloDaBrapi(g, analises);

// Linha da cesta: a cotação da opção, com as mesmas funções usadas pela trava e pelos gráficos
const linhaDaPerna = (g: SavedLeg, S: number, r: number, opcoes: OpcaoImportada[], analises: AnaliseDaSerie[]): LinhaDaCesta => {
  const pp = paramsPerna(pernaComPremio(g, opcoes), S, r, volDeReferencia(g, opcoes, analises));
  const parametros: PricingParams = {
    tipo: pp.tipo,
    S,
    K: pp.K,
    r: pp.r,
    venc: g.venc,
    entrada: pp.entrada,
    diasAte: pp.du,
    qtd: pp.qtd,
    signed: pp.signed,
    vol: pp.vol,
  };
  const { linha } = cotacaoDaOpcao(parametros, opcaoImportadaDaPerna(g, opcoes));
  return {
    linha,
    qtd: pp.qtd,
    total: -pp.signed * pp.entrada * pp.qtd,
    delta: linha.delta,
    gama: linha.gama,
    tetaDia: linha.tetaDia,
    vega: linha.vega,
  };
};

// Linhas da cesta, na ordem das opções
export const linhasDaCesta = (
  pernas: SavedLeg[],
  p: Pick<PricingParams, 'S' | 'r'>,
  opcoes: OpcaoImportada[],
  analises: AnaliseDaSerie[] = [],
): LinhaDaCesta[] => pernas.map((g) => linhaDaPerna(g, p.S, p.r, opcoes, analises));

// Rodapé: o total soma o fluxo; delta, gama e theta são ponderados pela quantidade de cada opção
export const totaisDaCesta = (linhas: LinhaDaCesta[]): TotaisDaCesta =>
  linhas.reduce(
    (soma, l) => ({
      total: soma.total + l.total,
      delta: soma.delta + l.delta * l.qtd,
      gama: soma.gama + l.gama * l.qtd,
      tetaDia: soma.tetaDia + l.tetaDia * l.qtd,
    }),
    { total: 0, delta: 0, gama: 0, tetaDia: 0 },
  );
