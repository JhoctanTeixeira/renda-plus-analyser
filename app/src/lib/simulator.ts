import { parseBR } from './numbers';
import type { Tipo } from './blackScholes';
import { diasUteisAte } from './diasUteis';

// Vencimentos da plataforma; os dias úteis até cada um são contados a partir de hoje (diasUteis.ts)
const EXPIRATIONS: string[] = [
  '11/12/2026', '18/12/2026', '23/12/2026', '30/12/2026', '08/01/2027',
  '15/01/2027', '22/01/2027', '19/02/2027', '19/03/2027', '16/04/2027',
  '21/05/2027', '18/06/2027', '16/07/2027', '20/08/2027', '17/09/2027',
  '15/10/2027', '19/11/2027',
];

// Strikes reais conhecidos (PETR4: lista visível na plataforma). Demais ativos recebem strikes ao redor da cotação.
const STRIKES_REAIS: Record<string, number[]> = {
  PETR4: [32.23, 32.48, 32.73, 32.98, 33.23, 33.73, 34.23, 34.73, 34.98, 35.23, 35.48, 35.73, 35.98, 36.48, 36.73, 36.98, 37.23, 37.48],
};

const strikesBase = (ativo: string, S: number): number[] => {
  const reais = STRIKES_REAIS[ativo];
  if (reais) return reais;
  const passo = S < 10 ? 0.25 : S < 50 ? 0.5 : 1;
  const base = Math.round(S / passo) * passo;
  const lista: number[] = [];
  for (let i = -12; i <= 12; i++) {
    const k = Math.round((base + i * passo) * 100) / 100;
    if (k > 0) lista.push(k);
  }
  return lista;
};

// Com planilha importada, a lista traz só os strikes dela; sem planilha, os strikes do ativo. Sem repetição e em ordem
const strikesForAsset = (ativo: string, S: number, importados: number[] = []): number[] => {
  if (importados.length > 0) return [...new Set(importados)].sort((a, b) => a - b);
  return strikesBase(ativo, S);
};

// Distância, em R$, entre a cotação e o strike sugerido (PUT um pouco fora do dinheiro)
const DESLOCAMENTO_STRIKE_SUGERIDO = 2;

// Strike da lista mais próximo do alvo
const strikeMaisProximo = (lista: number[], alvo: number): number =>
  lista.reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a));

// Strike sugerido: o da lista mais próximo de R$ 2,00 abaixo da cotação
const strikeSugerido = (lista: number[], S: number): number => strikeMaisProximo(lista, S - DESLOCAMENTO_STRIKE_SUGERIDO);

// Strike atual se existir na lista; senão, o sugerido
const effectiveStrike = (lista: number[], atual: number, S: number): number => {
  if (lista.includes(atual)) return atual;
  return strikeSugerido(lista, S);
};

// Dias úteis de hoje até o vencimento; zero para vencimento fora da lista
const diasDoVencimento = (venc: string): number => (EXPIRATIONS.includes(venc) ? diasUteisAte(venc) : 0);

// Vencimentos no formato dos seletores: "dd/mm/aaaa · N d.u."
const opcoesVencimento = (): { valor: string; rotulo: string }[] =>
  EXPIRATIONS.map((d) => ({ valor: d, rotulo: `${d} · ${diasDoVencimento(d)} d.u.` }));

type SavedCurve = { ver: boolean; cor: string; tipo: 'pl' | 'delta' | 'theta'; data: string; vol: string };
type SavedLeg = { cv: 'venda' | 'compra'; qtd: string; tipo: Tipo; venc: string; strike: string; entrada: string; vol: string };

const DEFAULT_CURVES: SavedCurve[] = [
  { ver: true, cor: '#2962ff', tipo: 'pl', data: 'hoje', vol: '' },
  { ver: true, cor: '#f23645', tipo: 'delta', data: 'hoje', vol: '' },
  { ver: true, cor: '#f0b90b', tipo: 'theta', data: 'hoje', vol: '' },
  { ver: true, cor: '#089981', tipo: 'pl', data: '19/02/2027', vol: '' },
];

const DEFAULT_LEGS: SavedLeg[] = [
  { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '' },
  { cv: 'compra', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '34,73', entrada: '0,20', vol: '' },
];

const CURVE_COLORS = ['#2962ff', '#f23645', '#f0b90b', '#089981', '#9c27b0', '#ff9800', '#00bcd4', '#e91e63'];
const TYPE_NAMES: Record<SavedCurve['tipo'], string> = { pl: 'Payoff', delta: 'Delta', theta: 'Theta' };

export {
  EXPIRATIONS, strikesForAsset, effectiveStrike, strikeSugerido, diasDoVencimento,
  DEFAULT_CURVES, DEFAULT_LEGS, CURVE_COLORS, TYPE_NAMES,
};
export type { SavedCurve, SavedLeg };

// ---- Cálculo do simulador (usa Black-Scholes e posição) ----
import { impliedVolatility } from './blackScholes';
import { position, type ParamsPosicao, type ResultadoPosicao } from './position';
import { formatNumber, signed } from './numbers';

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
  entrada: number;
  diasAte: number;
  qtd: number;
  signed: number;
  volImp: number | null;
  vol: number;
};

const simulatorParams = (e: SimulatorState): PricingParams => {
  const S = parseBR(e.cotacao) || 0;
  const K = e.strike;
  // Juros digitados (% a.a.); campo vazio usa a Selic de referência
  const r = e.juros.trim() === '' ? TAXA_JUROS_REFERENCIA : parseBR(e.juros) / 100;
  const entrada = parseBR(e.entrada) || 0;
  const diasAte = diasDoVencimento(e.venc);
  const volImp = impliedVolatility(e.tipo, S, K, diasAte / 252, r, entrada);
  // Volatilidade digitada (ou da planilha) tem prioridade; vazia, usa a implícita no prêmio
  const volDigitada = parseBR(e.vol) / 100;
  return {
    tipo: e.tipo, S, K, r, entrada, diasAte,
    qtd: parseBR(e.qtd) || 0,
    signed: e.lado === 'venda' ? -1 : 1,
    volImp,
    vol: volDigitada > 0 ? volDigitada : (volImp ?? 0.32),
  };
};

const positionParams = (p: PricingParams): ParamsPosicao => ({
  tipo: p.tipo, signed: p.signed, K: p.K, qtd: p.qtd, entrada: p.entrada, r: p.r,
});

type DefCurva = { cor: string; tipo: SavedCurve['tipo']; restante: number; vol: number; nome: string };

type SimulatorMode = 'datas' | 'tempo' | 'vol';

// Curvas do gráfico conforme o modo: datas da tabela, passagem do tempo ou variação da volatilidade
const curveDefinitions = (modo: SimulatorMode, p: PricingParams, curvas: SavedCurve[]): DefCurva[] => {
  if (modo === 'tempo') {
    const cores = ['#2962ff', '#00bcd4', '#f0b90b', '#ff9800', '#f23645'];
    return [0, 0.25, 0.5, 0.75, 1].map((f, i) => {
      const restante = Math.round(p.diasAte * (1 - f));
      const nome = f === 1 ? 'Vencimento' : restante === p.diasAte ? 'Hoje' : restante + ' d.u. restantes';
      return { cor: cores[i], tipo: 'pl', restante, vol: p.vol, nome };
    });
  }
  if (modo === 'vol') {
    const cores = ['#089981', '#00bcd4', '#2962ff', '#ff9800', '#f23645'];
    return [-10, -5, 0, 5, 10].map((d, i) => {
      const vol = Math.max(0.01, p.vol + d / 100);
      return { cor: cores[i], tipo: 'pl', restante: p.diasAte, vol, nome: 'Vol ' + signed(d) + ' p.p. (' + formatNumber(vol * 100, 1) + '%)' };
    });
  }
  return curvas
    .filter((c) => c.ver)
    .map((c) => {
      const du = c.data === 'hoje' ? 0 : diasDoVencimento(c.data);
      return {
        cor: c.cor,
        tipo: c.tipo,
        restante: p.diasAte - du,
        vol: parseBR(c.vol) > 0 ? parseBR(c.vol) / 100 : p.vol,
        nome: TYPE_NAMES[c.tipo] + ' · ' + (c.data === 'hoje' ? 'hoje' : c.data),
      };
    });
};

// Pontos de uma curva numa grade de preços de -40% a +40% da cotação
const curvePoints = (p: PricingParams, d: DefCurva, n = 80): { S: number; v: number }[] => {
  const minS = p.S * 0.6;
  const maxS = p.S * 1.4;
  const pontos: { S: number; v: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const S = minS + ((maxS - minS) * i) / n;
    const q: ResultadoPosicao = position(positionParams(p), S, d.vol, d.restante);
    pontos.push({ S, v: d.tipo === 'delta' ? q.delta : d.tipo === 'theta' ? q.teta : q.pl });
  }
  return pontos;
};

type ParamsPerna = { tipo: Tipo; signed: number; K: number; qtd: number; entrada: number; r: number; du: number; vol: number };

// Parâmetros de uma perna: volatilidade própria (ou implícita do prêmio) e dias úteis até o vencimento dela
const paramsPerna = (g: SavedLeg, S: number, r: number): ParamsPerna => {
  // Aceita texto digitado e também números guardados por versões antigas
  const strike = parseBR(String(g.strike));
  const entrada = parseBR(String(g.entrada));
  const qtd = parseBR(String(g.qtd));
  const du = diasDoVencimento(g.venc);
  const volImp = impliedVolatility(g.tipo, S, strike, du / 252, r, entrada);
  const vol = parseBR(g.vol) > 0 ? parseBR(g.vol) / 100 : (volImp ?? 0.32);
  return { tipo: g.tipo, signed: g.cv === 'venda' ? -1 : 1, K: strike, qtd, entrada, r, du, vol };
};

export {
  simulatorParams, positionParams, curveDefinitions, curvePoints, paramsPerna, TAXA_JUROS_REFERENCIA, opcoesVencimento,
};
export type { SimulatorState, PricingParams, DefCurva, SimulatorMode, ParamsPerna };
