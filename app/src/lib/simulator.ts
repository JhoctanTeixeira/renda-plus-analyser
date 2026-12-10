import { formatNumber, parseBR } from './numbers';
import { COR_SERIES } from './constants';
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
  { ver: true, cor: '#0072B2', tipo: 'pl', data: 'hoje', vol: '' },
  { ver: true, cor: '#D55E00', tipo: 'delta', data: 'hoje', vol: '' },
  { ver: true, cor: '#8C5A00', tipo: 'theta', data: 'hoje', vol: '' },
  { ver: true, cor: '#009E73', tipo: 'pl', data: '19/02/2027', vol: '' },
];

// Exemplo inicial de cesta: PUT vendida e PUT comprada. A volatilidade de 32% é um exemplo, para o resultado de hoje não começar zerado
const DEFAULT_LEGS: SavedLeg[] = [
  { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,75', vol: '32' },
  { cv: 'compra', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '34,73', entrada: '0,20', vol: '32' },
];

const CURVE_COLORS = COR_SERIES;
const TYPE_NAMES: Record<SavedCurve['tipo'], string> = { pl: 'Payoff', delta: 'Delta', theta: 'Theta' };

export {
  EXPIRATIONS, strikesForAsset, effectiveStrike, strikeSugerido, diasDoVencimento,
  DEFAULT_CURVES, DEFAULT_LEGS, CURVE_COLORS, TYPE_NAMES,
};
export type { SavedCurve, SavedLeg };

// ---- Cálculo do simulador (usa Black-Scholes e posição) ----
import { impliedVolatility } from './blackScholes';
import { position, type ParamsPosicao, type ResultadoPosicao } from './position';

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
// Valor da data de uma curva que segue o controle de tempo
const DATA_DO_CONTROLE = 'controle';

// Dias úteis restantes de uma curva, conforme a data escolhida na linha da tabela
const restanteDaCurva = (modo: SimulatorMode, c: SavedCurve, p: PricingParams, restanteSelecionado: number): number => {
  if (c.data === DATA_DO_CONTROLE) return modo === 'tempo' ? restanteSelecionado : p.diasAte;
  if (c.data === 'hoje') return p.diasAte;
  return Math.max(0, p.diasAte - diasDoVencimento(c.data));
};

// Nome de cada curva na legenda: tipo, data e, no modo de volatilidade, a volatilidade usada
const nomeDaCurva = (modo: SimulatorMode, c: SavedCurve, vol: number): string => {
  const data = c.data === 'hoje' ? 'hoje' : c.data === DATA_DO_CONTROLE ? 'data do controle' : c.data;
  const base = TYPE_NAMES[c.tipo] + ' · ' + data;
  return modo === 'vol' ? base + ' · vol ' + formatNumber(vol * 100, 1) + '%' : base;
};

// Curvas do gráfico: uma por linha da tabela marcada para mostrar, em qualquer modo.
// Nos modos de tempo e de volatilidade, as linhas que seguem o controle usam o valor escolhido nele.
const curveDefinitions = (modo: SimulatorMode, p: PricingParams, curvas: SavedCurve[], restanteSelecionado = p.diasAte, volSelecionada = p.vol): DefCurva[] =>
  curvas
    .filter((c) => c.ver)
    .map((c) => {
      const digitada = parseBR(c.vol);
      const padrao = modo === 'vol' ? volSelecionada : p.vol;
      const vol = digitada > 0 ? digitada / 100 : padrao;
      return {
        cor: c.cor,
        tipo: c.tipo,
        restante: restanteDaCurva(modo, c, p, restanteSelecionado),
        vol,
        nome: nomeDaCurva(modo, c, vol),
      };
    });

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

export {
  simulatorParams, positionParams, curveDefinitions, curvePoints, paramsPerna, TAXA_JUROS_REFERENCIA, opcoesVencimento, DATA_DO_CONTROLE,
};
export type { SimulatorState, PricingParams, DefCurva, SimulatorMode, ParamsPerna };
