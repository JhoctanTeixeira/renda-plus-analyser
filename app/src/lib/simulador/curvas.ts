import { COR_SERIES } from '../constants';
import { formatNumber, parseBR } from '../formatacao/numbers';
import { position, type ResultadoPosicao } from '../financas/position';
import { diasDoVencimento } from './vencimentos';
import { positionParams, type PricingParams } from './simulator';

// Curva salva na tabela de curvas do simulador
// Volatilidade `vol` vale para todas as opções; `volPorPerna` (na ordem da cesta) sobrepõe a de cada opção quando preenchida
type SavedCurve = { ver: boolean; cor: string; tipo: 'pl' | 'delta' | 'theta'; data: string; vol: string; volPorPerna?: string[] };

// Curva pronta para desenhar: resultado a calcular com os dias úteis e a volatilidade indicados
type DefCurva = { cor: string; tipo: SavedCurve['tipo']; restante: number; vol: number; nome: string };

// Modo do gráfico: datas da tabela, passagem do tempo ou variação da volatilidade
type SimulatorMode = 'datas' | 'tempo' | 'vol';

const DEFAULT_CURVES: SavedCurve[] = [
  { ver: true, cor: COR_SERIES[0], tipo: 'pl', data: 'hoje', vol: '' },
  { ver: true, cor: COR_SERIES[1], tipo: 'delta', data: 'hoje', vol: '' },
  { ver: true, cor: COR_SERIES[4], tipo: 'theta', data: 'hoje', vol: '' },
  { ver: true, cor: COR_SERIES[2], tipo: 'pl', data: '19/02/2027', vol: '' },
];

const CURVE_COLORS = COR_SERIES;
const TYPE_NAMES: Record<SavedCurve['tipo'], string> = { pl: 'Payoff', delta: 'Delta', theta: 'Theta' };

// Valor da data de uma curva que segue o controle de tempo
const DATA_DO_CONTROLE = 'controle';

// Dias úteis restantes de uma curva, conforme a data escolhida na linha da tabela
const restanteDaCurva = (modo: SimulatorMode, c: SavedCurve, p: PricingParams, restanteSelecionado: number): number => {
  // No modo de tempo, as curvas "hoje" e "data do controle" seguem a data escolhida no controle
  if (modo === 'tempo' && (c.data === DATA_DO_CONTROLE || c.data === 'hoje')) return restanteSelecionado;
  if (c.data === DATA_DO_CONTROLE || c.data === 'hoje') return p.diasAte;
  return Math.max(0, p.diasAte - diasDoVencimento(c.data));
};

// Nome de cada curva na legenda: tipo, data e, no modo de volatilidade, a volatilidade usada
const nomeDaCurva = (modo: SimulatorMode, c: SavedCurve, vol: number): string => {
  const segueControle = c.data === DATA_DO_CONTROLE || (modo === 'tempo' && c.data === 'hoje');
  const data = segueControle ? 'data do controle' : c.data === 'hoje' ? 'hoje' : c.data;
  const base = TYPE_NAMES[c.tipo] + ' · ' + data;
  return modo === 'vol' ? base + ' · vol ' + formatNumber(vol * 100, 1) + '%' : base;
};

// Curvas do gráfico: uma por linha da tabela marcada para mostrar, em qualquer modo.
// Nos modos de tempo e de volatilidade, as linhas que seguem o controle usam o valor escolhido nele.
const curveDefinitions = (
  modo: SimulatorMode,
  p: PricingParams,
  curvas: SavedCurve[],
  restanteSelecionado = p.diasAte,
  volSelecionada = p.vol,
): DefCurva[] =>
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

export { DEFAULT_CURVES, CURVE_COLORS, TYPE_NAMES, DATA_DO_CONTROLE, curveDefinitions, curvePoints };
export type { SavedCurve, DefCurva, SimulatorMode };
