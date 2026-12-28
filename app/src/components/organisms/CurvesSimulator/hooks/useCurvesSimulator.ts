import { useMemo, useState } from 'react';
import { CURVE_COLORS, type SavedCurve } from '../../../../lib/simulador/curvas';
import { alterarVolDaOpcao, definicoesDasPernas, maiorVencimento, pontosDasPernas, type PernaCurva } from '../../../../lib/simulador/curvasDasPernas';
import { paramsDaCesta } from '../../../../lib/simulador/cesta';
import { codigoDaOpcao } from '../../../../lib/simulador/linhaDaCesta';
import { diasCorridosEntre, somarDiasCorridos } from '../../../../lib/datas/diasUteis';
import { useMercado } from '../../../../lib/mercado/hooks/useMercado';
import type { UseCurvesSimulatorArgs } from '../types/useCurvesSimulator.types';

// Volatilidade usada quando a cesta ainda não tem opções
const VOLATILIDADE_PADRAO = 0.32;

// Estado do gráfico de curvas: controles de tempo e volatilidade, curvas somadas entre as opções e edição da lista de curvas
const useCurvesSimulator = ({ mercado, pernas, analises, modo, curvas, onCurvas, dataInicial }: UseCurvesSimulatorArgs) => {
  const { opcoes } = useMercado();
  // Parâmetros de cada opção da cesta, com o vencimento dela para as curvas por data
  const pernasDoGrafico = useMemo<PernaCurva[]>(
    () => paramsDaCesta(pernas, mercado, opcoes, analises).map((parametros, i) => ({ ...parametros, venc: pernas[i].venc })),
    [pernas, mercado, opcoes, analises],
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
        pontos: pontosDasPernas(pernasDoGrafico, mercado.S, d),
      })),
    [modo, pernasDoGrafico, curvas, dataEscolhida, volPct, mercado.S],
  );

  // Ticker de cada opção (ou "Opção n" quando digitada à mão), para os títulos das colunas de volatilidade
  const rotulosDasOpcoes = useMemo(() => pernas.map((g, i) => codigoDaOpcao(g, opcoes, analises) ?? `Opção ${i + 1}`), [pernas, opcoes, analises]);

  const alterar = (i: number, parcial: Partial<SavedCurve>) => onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, ...parcial } : c)));

  const alterarVolDaCurva = (i: number, opcao: number, texto: string) =>
    onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, volPorPerna: alterarVolDaOpcao(c, pernasDoGrafico.length, opcao, texto) } : c)));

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
    rotulosDasOpcoes,
    alterar,
    alterarVolDaCurva,
    adicionar,
    remover,
  };
};

export { useCurvesSimulator };
