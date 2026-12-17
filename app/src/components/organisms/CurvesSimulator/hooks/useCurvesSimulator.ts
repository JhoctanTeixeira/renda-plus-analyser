import { useMemo, useState } from 'react';
import { CURVE_COLORS, type SavedCurve } from '../../../../lib/simulador/curvas';
import { definicoesDasPernas, maiorVencimento, pontosDasPernas, type PernaCurva } from '../../../../lib/simulador/curvasDasPernas';
import { paramsDaCesta } from '../../../../lib/simulador/cesta';
import { diasCorridosEntre, somarDiasCorridos } from '../../../../lib/datas/diasUteis';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import type { UseCurvesSimulatorArgs } from '../types/useCurvesSimulator.types';

// Volatilidade usada quando a cesta ainda não tem opções
const VOLATILIDADE_PADRAO = 0.32;

// Estado do gráfico de curvas: controles de tempo e volatilidade, curvas somadas entre as opções e edição da lista de curvas
const useCurvesSimulator = ({ p, pernas, modo, curvas, onCurvas, dataInicial }: UseCurvesSimulatorArgs) => {
  const { opcoes } = useMercado();
  // Parâmetros de cada opção da cesta, com o vencimento dela para as curvas por data
  const pernasDoGrafico = useMemo<PernaCurva[]>(
    () => paramsDaCesta(pernas, p, opcoes).map((parametros, i) => ({ ...parametros, venc: pernas[i].venc })),
    [pernas, p, opcoes],
  );
  // Dias corridos depois da data inicial, escolhidos no controle de tempo, até o vencimento mais distante
  const [deslocamento, setDeslocamento] = useState(0);
  const vencimentoFinal = useMemo(
    () =>
      maiorVencimento(
        pernasDoGrafico.map((perna) => perna.venc),
        dataInicial,
      ),
    [pernasDoGrafico, dataInicial],
  );
  const totalDias = useMemo(() => diasCorridosEntre(dataInicial, vencimentoFinal), [dataInicial, vencimentoFinal]);
  const dataEscolhida = useMemo(() => somarDiasCorridos(dataInicial, Math.min(deslocamento, totalDias)), [dataInicial, deslocamento, totalDias]);
  // Volatilidade média das opções, usada como ponto de partida do controle de volatilidade
  const volMedia = useMemo(
    () => (pernasDoGrafico.length > 0 ? pernasDoGrafico.reduce((soma, perna) => soma + perna.vol, 0) / pernasDoGrafico.length : VOLATILIDADE_PADRAO),
    [pernasDoGrafico],
  );
  const [volEscolhidaPct, setVolEscolhidaPct] = useState<number | null>(null);
  const volPct = volEscolhidaPct ?? Math.round(volMedia * 100);
  // Os pontos são o trabalho mais pesado: só são refeitos quando algo que os define muda
  const grafico = useMemo(
    () =>
      definicoesDasPernas(modo, pernasDoGrafico, curvas, dataEscolhida, volPct / 100).map((d) => ({
        cor: d.cor,
        nome: d.nome,
        pontos: pontosDasPernas(pernasDoGrafico, p.S, d),
      })),
    [modo, pernasDoGrafico, curvas, dataEscolhida, volPct, p.S],
  );

  const alterar = (i: number, parcial: Partial<SavedCurve>) => onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, ...parcial } : c)));

  const adicionar = () =>
    onCurvas([...curvas, { ver: true, cor: CURVE_COLORS[curvas.length % CURVE_COLORS.length], tipo: 'pl', data: 'hoje', vol: '' }]);

  const remover = (i: number) => onCurvas(curvas.filter((_, idx) => idx !== i));

  return {
    deslocamento,
    setDeslocamento,
    totalDias,
    volMedia,
    volPct,
    setVolEscolhidaPct,
    grafico,
    alterar,
    adicionar,
    remover,
  };
};

export { useCurvesSimulator };
