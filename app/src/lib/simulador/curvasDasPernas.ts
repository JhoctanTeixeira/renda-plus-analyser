import { formatNumber, parseBR } from '../formatacao/numbers';
import { position } from '../financas/position';
import { diasUteisEntre } from '../datas/diasUteis';
import { DATA_DO_CONTROLE, TYPE_NAMES, type SavedCurve, type SimulatorMode } from './curvas';
import { diasDoVencimento } from './vencimentos';
import type { ParamsPerna } from './simulator';

// Perna da cesta pronta para o gráfico: parâmetros de preço e gregas, mais o vencimento da opção (dd/mm/aaaa)
export type PernaCurva = ParamsPerna & { venc: string };

// Curva pronta para desenhar: cada perna tem seus próprios dias úteis restantes e sua volatilidade
export type DefCurvaPernas = { cor: string; tipo: SavedCurve['tipo']; nome: string; restante: number[]; vol: number[] };

const PASSOS_DA_GRADE = 80;

// Data em milissegundos, a partir de dd/mm/aaaa, para comparar vencimentos
const tempoDaData = (data: string): number => {
  const [dia, mes, ano] = data.split('/').map(Number);
  return Date.UTC(ano, mes - 1, dia);
};

// Vencimento mais distante entre as pernas; sem pernas, a própria data inicial
export const maiorVencimento = (vencimentos: string[], dataInicial: string): string =>
  vencimentos.reduce((maior, venc) => (tempoDaData(venc) > tempoDaData(maior) ? venc : maior), dataInicial);

// Dias úteis restantes de cada perna numa curva, conforme a data da linha e o controle de tempo
const restanteDaPerna = (modo: SimulatorMode, c: SavedCurve, perna: PernaCurva, dataEscolhida: string): number => {
  const segueControle = c.data === DATA_DO_CONTROLE || c.data === 'hoje';
  // No modo de tempo, as linhas "hoje" e "data do controle" seguem a data escolhida no controle
  if (modo === 'tempo' && segueControle) return diasUteisEntre(dataEscolhida, perna.venc);
  if (segueControle) return perna.du;
  return Math.max(0, perna.du - diasDoVencimento(c.data));
};

// Nome de cada curva na legenda: tipo, data e, no modo de volatilidade, a volatilidade usada
const nomeDaCurvaDasPernas = (modo: SimulatorMode, c: SavedCurve, volDigitada: number, volSelecionada: number): string => {
  const segueControle = c.data === DATA_DO_CONTROLE || (modo === 'tempo' && c.data === 'hoje');
  const data = segueControle ? 'data do controle' : c.data === 'hoje' ? 'hoje' : c.data;
  const base = `${TYPE_NAMES[c.tipo]} · ${data}`;
  if (modo !== 'vol') return base;
  const volNome = volDigitada > 0 ? volDigitada : volSelecionada * 100;
  return `${base} · vol ${formatNumber(volNome, 1)}%`;
};

// Curvas do gráfico, uma por linha marcada para mostrar. A volatilidade digitada na linha vale para todas as pernas;
// em branco, cada perna usa a sua, e no modo de volatilidade usa a escolhida no controle
const definicoesDasPernas = (
  modo: SimulatorMode,
  pernas: PernaCurva[],
  curvas: SavedCurve[],
  dataEscolhida: string,
  volSelecionada: number,
): DefCurvaPernas[] =>
  curvas
    .filter((c) => c.ver)
    .map((c) => {
      const volDigitada = parseBR(c.vol);
      return {
        cor: c.cor,
        tipo: c.tipo,
        nome: nomeDaCurvaDasPernas(modo, c, volDigitada, volSelecionada),
        restante: pernas.map((perna) => restanteDaPerna(modo, c, perna, dataEscolhida)),
        vol: pernas.map((perna) => {
          if (volDigitada > 0) return volDigitada / 100;
          return modo === 'vol' ? volSelecionada : perna.vol;
        }),
      };
    });

// Pontos de uma curva somada entre as pernas, numa grade de 60% a 140% da cotação atual
const pontosDasPernas = (pernas: PernaCurva[], precoAtual: number, d: DefCurvaPernas, passos = PASSOS_DA_GRADE): { S: number; v: number }[] => {
  const minS = precoAtual * 0.6;
  const maxS = precoAtual * 1.4;
  const pontos: { S: number; v: number }[] = [];
  for (let i = 0; i <= passos; i++) {
    const S = minS + ((maxS - minS) * i) / passos;
    let soma = 0;
    pernas.forEach((perna, k) => {
      const q = position(perna, S, d.vol[k], d.restante[k]);
      soma += d.tipo === 'delta' ? q.delta : d.tipo === 'theta' ? q.teta : q.pl;
    });
    pontos.push({ S, v: soma });
  }
  return pontos;
};

export { definicoesDasPernas, pontosDasPernas };
