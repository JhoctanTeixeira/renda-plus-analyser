import { parseBR } from '../formatacao/numbers';
import type { Tipo } from '../financas/blackScholes';
import { diasDoVencimento } from './vencimentos';
import { diasUteisEntre } from '../datas/diasUteis';
import { impliedVolatility } from '../financas/blackScholes';
import type { ParamsPosicao } from '../financas/position';

// Opção da cesta: lado, tipo, vencimento, strike, quantidade, preço de entrada e volatilidade digitada
type SavedLeg = { cv: 'venda' | 'compra'; qtd: string; tipo: Tipo; venc: string; strike: string; entrada: string; vol: string };

// Exemplo inicial de cesta: PUT vendida e PUT comprada. A volatilidade de 32% é um exemplo, para o resultado de hoje não começar zerado
const DEFAULT_LEGS: SavedLeg[] = [
  { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '32' },
  { cv: 'compra', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '34,73', entrada: '0,20', vol: '32' },
];

// Taxa livre de risco do modelo: Selic meta de 13,75% a.a., vigente após o Copom de 4/11/2026
const TAXA_JUROS_REFERENCIA = 0.1375;

type SimulatorState = {
  ativo: string;
  cotacao: string;
  juros: string;
  lado: 'venda' | 'compra';
  tipo: Tipo;
  venc: string;
  strike: number;
  qtd: string;
  entrada: string;
  vol: string;
};

type PricingParams = {
  tipo: Tipo;
  S: number;
  K: number;
  r: number;
  venc: string;
  entrada: number;
  diasAte: number;
  qtd: number;
  signed: number;
  volImp: number | null;
  vol: number;
};

// Negócio da planilha: preço da ação e data do negócio em que o prêmio foi fechado
type UltimoNegocio = { precoAcao: number | null; data: string | null };

// Volatilidade implícita de um prêmio. Um prêmio de negócio da planilha usa a ação e os dias úteis daquele dia, não os de hoje.
const volatilidadeDoPremio = (
  p: Pick<PricingParams, 'tipo' | 'S' | 'K' | 'r' | 'venc' | 'diasAte'>,
  premio: number,
  negocio: UltimoNegocio | null,
): number | null => {
  if (negocio && negocio.precoAcao !== null && negocio.data) {
    return impliedVolatility(p.tipo, negocio.precoAcao, p.K, diasUteisEntre(negocio.data, p.venc) / 252, p.r, premio);
  }
  return impliedVolatility(p.tipo, p.S, p.K, p.diasAte / 252, p.r, premio);
};

// Taxa de juros do modelo a partir do texto digitado (% a.a.); campo vazio usa a Selic de referência
const taxaDeJuros = (juros: string): number => (juros.trim() === '' ? TAXA_JUROS_REFERENCIA : parseBR(juros) / 100);

const simulatorParams = (e: SimulatorState, negocioDaEntrada: UltimoNegocio | null = null): PricingParams => {
  const S = parseBR(e.cotacao) || 0;
  const K = e.strike;
  const r = taxaDeJuros(e.juros);
  const entrada = parseBR(e.entrada) || 0;
  const diasAte = diasDoVencimento(e.venc);
  const base = { tipo: e.tipo, S, K, r, venc: e.venc, entrada, diasAte };
  const volImp = volatilidadeDoPremio(base, entrada, negocioDaEntrada);
  // Volatilidade digitada (ou da planilha) tem prioridade; vazia, usa a implícita no prêmio
  const volDigitada = parseBR(e.vol) / 100;
  return {
    ...base,
    qtd: parseBR(e.qtd) || 0,
    signed: e.lado === 'venda' ? -1 : 1,
    volImp,
    vol: volDigitada > 0 ? volDigitada : (volImp ?? 0.32),
  };
};

const positionParams = (p: PricingParams): ParamsPosicao => ({
  tipo: p.tipo, signed: p.signed, K: p.K, qtd: p.qtd, entrada: p.entrada, r: p.r,
});

type ParamsPerna = { tipo: Tipo; signed: number; K: number; qtd: number; entrada: number; r: number; du: number; vol: number };

// Parâmetros de uma opção da cesta: volatilidade própria (ou implícita do prêmio) e dias úteis até o vencimento dela
// volDaPlanilha: volatilidade implícita da mesma opção na planilha importada, quando existir
const paramsPerna = (g: SavedLeg, S: number, r: number, volDaPlanilha: number | null = null): ParamsPerna => {
  // Aceita texto digitado e também números guardados por versões antigas
  const strike = parseBR(String(g.strike));
  const entrada = parseBR(String(g.entrada));
  const qtd = parseBR(String(g.qtd));
  const du = diasDoVencimento(g.venc);
  const volImp = impliedVolatility(g.tipo, S, strike, du / 252, r, entrada);
  const vol = parseBR(g.vol) > 0 ? parseBR(g.vol) / 100 : (volDaPlanilha ?? volImp ?? 0.32);
  return { tipo: g.tipo, signed: g.cv === 'venda' ? -1 : 1, K: strike, qtd, entrada, r, du, vol };
};

export { DEFAULT_LEGS, TAXA_JUROS_REFERENCIA, taxaDeJuros, simulatorParams, positionParams, paramsPerna, volatilidadeDoPremio };
export type { SavedLeg, SimulatorState, PricingParams, ParamsPerna, UltimoNegocio };
