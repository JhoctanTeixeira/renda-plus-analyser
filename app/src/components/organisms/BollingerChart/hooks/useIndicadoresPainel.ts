import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { HistogramSeries, LineSeries, LineStyle, type IChartApi, type ISeriesApi, type MouseEventParams, type Time } from 'lightweight-charts';
import { COR_BANDA } from '../../../../lib/constants';
import { CATALOGO_INDICADORES, type IdIndicador } from '../../../../lib/indicadores/catalogo';
import { calcularIndicador, type CandleComVolume, type LinhaIndicador } from '../../../../lib/indicadores/calcularIndicador';

type SerieIndicador = ISeriesApi<'Line'>;
type GrupoDeSeries = { series: SerieIndicador[]; nomes: string[] };

// Valor atual de uma linha, mostrado na legenda do gráfico
export type ValorIndicador = { chave: string; nome: string; valor: number };

type Parametros = {
  chartRef: RefObject<IChartApi | null>;
  dados: CandleComVolume[];
  // Indicadores de painel ligados, na ordem em que aparecem abaixo do preço (o primeiro é o painel de cima)
  ids: IdIndicador[];
  // Cor escolhida no painel de configuração para o RSI; os demais usam a cor padrão do catálogo
  corDoRsi: string;
};

const definicaoDe = (id: IdIndicador) => CATALOGO_INDICADORES.find((d) => d.id === id);

// Cor de cada linha: o RSI usa a cor escolhida no painel de configuração; os demais, a padrão do catálogo
const corDaLinha = (id: IdIndicador, indice: number, corDoRsi: string): string => {
  if (id === 'rsi') return corDoRsi;
  return definicaoDe(id)?.cores[indice] ?? COR_BANDA;
};

// Histograma e linha são criados de formas diferentes, mas a mesma interface serve para os dois
const criarSerie = (chart: IChartApi, linha: LinhaIndicador, cor: string, painel: number): SerieIndicador => {
  if (linha.tipo === 'histograma') {
    return chart.addSeries(HistogramSeries, { color: cor, priceLineVisible: false, lastValueVisible: false }, painel) as unknown as SerieIndicador;
  }
  return chart.addSeries(
    LineSeries,
    { color: cor, lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: true },
    painel,
  ) as SerieIndicador;
};

// Desenha os indicadores de painel: cada um num painel próprio, abaixo do preço, na ordem recebida
export const useIndicadoresPainel = ({ chartRef, dados, ids, corDoRsi }: Parametros) => {
  const grupos = useRef(new Map<IdIndicador, GrupoDeSeries>());
  // Quais painéis existem e quantas linhas cada um tem: quando muda, os painéis são montados de novo
  const layoutRef = useRef('');
  const ultimosRef = useRef<ValorIndicador[]>([]);
  const [valores, setValores] = useState<ValorIndicador[]>([]);

  // A lista chega como array novo a cada render; a chave de texto evita recalcular sem motivo
  const chave = ids.join(',');
  const idsEstaveis = useMemo(() => (chave ? (chave.split(',') as IdIndicador[]) : []), [chave]);

  // Cálculo e desenho: roda quando muda a lista de painéis, os dados ou a cor do RSI
  useEffect(() => {
    let cancelado = false;
    const sincronizar = (chart: IChartApi, resultados: Map<IdIndicador, LinhaIndicador[]>) => {
      const mapa = grupos.current;
      const layout = idsEstaveis.map((id) => `${id}:${resultados.get(id)?.length ?? 0}`).join('|');
      if (layout !== layoutRef.current) {
        // Painéis mudaram: remove todas as séries de indicador e monta cada uma no seu painel, abaixo do preço
        mapa.forEach((grupo) => grupo.series.forEach((serie) => chart.removeSeries(serie)));
        mapa.clear();
        const total = idsEstaveis.length + 1;
        let guarda = 0;
        while (chart.panes().length < total && guarda++ < 20) chart.addPane(true);
        guarda = 0;
        while (chart.panes().length > total && guarda++ < 20) chart.removePane(chart.panes().length - 1);
        idsEstaveis.forEach((id, indice) => {
          const linhas = resultados.get(id);
          if (!linhas) return;
          const series = linhas.map((linha, i) => criarSerie(chart, linha, corDaLinha(id, i, corDoRsi), indice + 1));
          mapa.set(id, { series, nomes: linhas.map((linha) => linha.nome) });
          definicaoDe(id)?.niveis?.forEach(({ valor, titulo }) =>
            series[0].createPriceLine({
              price: valor,
              color: COR_BANDA,
              lineWidth: 1,
              lineStyle: LineStyle.Dashed,
              axisLabelVisible: true,
              title: titulo,
            }),
          );
        });
        layoutRef.current = layout;
      }
      // Valores: atualiza as séries que já existem
      idsEstaveis.forEach((id) => {
        const linhas = resultados.get(id);
        const grupo = mapa.get(id);
        if (!linhas || !grupo) return;
        grupo.series.forEach((serie, i) => {
          serie.applyOptions({ color: corDaLinha(id, i, corDoRsi) });
          serie.setData(linhas[i].pontos as never);
        });
      });
      chart
        .panes()
        .slice(1)
        .forEach((painel) => painel.setStretchFactor(0.4));

      // Legenda: último valor de cada linha, enquanto o cursor não está sobre o gráfico
      const ultimos: ValorIndicador[] = [];
      idsEstaveis.forEach((id) => {
        const linhas = resultados.get(id);
        linhas?.forEach((linha) => {
          const ultimo = linha.pontos.at(-1);
          if (ultimo) ultimos.push({ chave: `${id}:${linha.nome}`, nome: linha.nome, valor: ultimo.value });
        });
      });
      ultimosRef.current = ultimos;
      setValores(ultimos);
    };

    const chart = chartRef.current;
    if (!chart) return;
    const calcular = async () => {
      const resultados = new Map<IdIndicador, LinhaIndicador[]>();
      for (const id of idsEstaveis) {
        const definicao = definicaoDe(id);
        if (!definicao) continue;
        const linhas = await calcularIndicador(id, dados, definicao.parametros);
        if (cancelado) return;
        resultados.set(id, linhas);
      }
      if (cancelado || !chartRef.current) return;
      sincronizar(chartRef.current, resultados);
    };
    void calcular();
    return () => {
      cancelado = true;
    };
  }, [chartRef, idsEstaveis, dados, corDoRsi]);

  // Ao passar o cursor, a legenda mostra os valores da barra apontada
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const aoMover = (param: MouseEventParams<Time>) => {
      if (param.time === undefined) {
        setValores(ultimosRef.current);
        return;
      }
      const lista: ValorIndicador[] = [];
      CATALOGO_INDICADORES.forEach(({ id }) => {
        const grupo = grupos.current.get(id);
        grupo?.series.forEach((serie, i) => {
          const dado = param.seriesData.get(serie);
          if (dado && 'value' in dado) lista.push({ chave: `${id}:${grupo.nomes[i]}`, nome: grupo.nomes[i], valor: dado.value });
        });
      });
      setValores(lista);
    };
    chart.subscribeCrosshairMove(aoMover);
    return () => chart.unsubscribeCrosshairMove(aoMover);
  }, [chartRef]);

  return valores;
};
