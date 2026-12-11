import { useMemo, useState } from 'react';
import { CURVE_COLORS, curveDefinitions, curvePoints, type SavedCurve } from '../../../../lib/simulador/curvas';
import { diasCorridosEntre, diasUteisEntre, somarDiasCorridos } from '../../../../lib/datas/diasUteis';
import type { UseCurvesSimulatorArgs } from '../types/useCurvesSimulator.types';

// Estado do gráfico de curvas: controles de tempo e volatilidade, curvas calculadas e edição da lista de curvas
const useCurvesSimulator = ({ p, modo, curvas, onCurvas, dataInicial, venc }: UseCurvesSimulatorArgs) => {
  // Dias corridos depois da data inicial, escolhidos no controle de tempo
  const [deslocamento, setDeslocamento] = useState(0);
  // Datas e dias só são recalculados quando a data inicial, o vencimento ou o controle mudam
  const totalDias = useMemo(() => diasCorridosEntre(dataInicial, venc), [dataInicial, venc]);
  // Dias úteis restantes na data escolhida: o gráfico só muda quando o controle é solto
  const restanteEscolhido = useMemo(() => {
    const dataEscolhida = somarDiasCorridos(dataInicial, Math.min(deslocamento, totalDias));
    return diasUteisEntre(dataEscolhida, venc);
  }, [dataInicial, deslocamento, totalDias, venc]);
  // Volatilidade escolhida no controle de volatilidade, começando na volatilidade atual da posição
  const [volEscolhidaPct, setVolEscolhidaPct] = useState<number | null>(null);
  const volPct = volEscolhidaPct ?? Math.round(p.vol * 100);
  // Os pontos das curvas são o trabalho mais pesado: só são refeitos quando algo que os define muda
  const grafico = useMemo(() => {
    const defs = curveDefinitions(modo, p, curvas, restanteEscolhido, volPct / 100);
    return defs.map((d) => ({ cor: d.cor, nome: d.nome, pontos: curvePoints(p, d) }));
  }, [modo, p, curvas, restanteEscolhido, volPct]);

  const alterar = (i: number, parcial: Partial<SavedCurve>) =>
    onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, ...parcial } : c)));

  const adicionar = () =>
    onCurvas([...curvas, { ver: true, cor: CURVE_COLORS[curvas.length % CURVE_COLORS.length], tipo: 'pl', data: 'hoje', vol: '' }]);

  const remover = (i: number) => onCurvas(curvas.filter((_, idx) => idx !== i));

  return {
    deslocamento,
    setDeslocamento,
    totalDias,
    volPct,
    setVolEscolhidaPct,
    grafico,
    alterar,
    adicionar,
    remover,
  };
};

export { useCurvesSimulator };
