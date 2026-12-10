import { useState } from 'react';
import { CURVE_COLORS, curveDefinitions, curvePoints, type SavedCurve } from '../../../../lib/simulador/curvas';
import { diasCorridosEntre, diasUteisEntre, somarDiasCorridos } from '../../../../lib/datas/diasUteis';
import type { UseCurvesSimulatorArgs } from '../types/useCurvesSimulator.types';

// Estado do gráfico de curvas: controles de tempo e volatilidade, curvas calculadas e edição da lista de curvas
const useCurvesSimulator = ({ p, modo, curvas, onCurvas, dataInicial, venc }: UseCurvesSimulatorArgs) => {
  // Dias corridos depois da data inicial, escolhidos no controle de tempo
  const [deslocamento, setDeslocamento] = useState(0);
  const totalDias = diasCorridosEntre(dataInicial, venc);
  const dataEscolhida = somarDiasCorridos(dataInicial, Math.min(deslocamento, totalDias));
  const restanteEscolhido = diasUteisEntre(dataEscolhida, venc);
  // Volatilidade escolhida no controle de volatilidade, começando na volatilidade atual da posição
  const [volEscolhidaPct, setVolEscolhidaPct] = useState<number | null>(null);
  const volPct = volEscolhidaPct ?? Math.round(p.vol * 100);
  const defs = curveDefinitions(modo, p, curvas, restanteEscolhido, volPct / 100);
  const grafico = defs.map((d) => ({ cor: d.cor, nome: d.nome, pontos: curvePoints(p, d) }));

  const alterar = (i: number, parcial: Partial<SavedCurve>) =>
    onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, ...parcial } : c)));

  const adicionar = () =>
    onCurvas([...curvas, { ver: true, cor: CURVE_COLORS[curvas.length % CURVE_COLORS.length], tipo: 'pl', data: 'hoje', vol: '' }]);

  const remover = (i: number) => onCurvas(curvas.filter((_, idx) => idx !== i));

  return {
    deslocamento,
    setDeslocamento,
    totalDias,
    dataEscolhida,
    volPct,
    setVolEscolhidaPct,
    grafico,
    alterar,
    adicionar,
    remover,
  };
};

export { useCurvesSimulator };
