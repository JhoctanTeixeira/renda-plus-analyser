import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { LineStyle, type IChartApi, type MouseEventParams, type Time } from 'lightweight-charts';
import { COR_BANDA } from '../../../../lib/constants';
import { CATALOGO_INDICADORES, type DefinicaoIndicador, type ParametrosIndicador } from '../../../../lib/indicadores/catalogo';
import { calcularIndicador, type CandleComVolume, type LinhaIndicador } from '../../../../lib/indicadores/calcularIndicador';
import { corDaLinhaDoIndicador, type CoresDosIndicadores } from '../../../../lib/indicadores/coresDosIndicadores';
import { parametrosDoIndicador, type ParametrosSalvos } from '../../../../lib/indicadores/configuracaoDosIndicadores';
import { configPadrao, estiloDoIndicador, tiposPadraoDoIndicador, type ConfigDaLinha, type EstiloDoIndicador, type EstilosSalvos, type TipoDeLinha } from '../../../../lib/indicadores/estiloDasLinhas';
import { aparenciaDaLinha } from '../utils/aparenciaDasLinhas';
import { aplicarBaseDasColunas, criarSerieDaLinha, type SerieDaLinha } from '../utils/criarSerieDaLinha';

type SerieIndicador = SerieDaLinha;
type GrupoDeSeries = { series: SerieIndicador[]; nomes: string[]; tipos: TipoDeLinha[] };

// Valor atual de uma linha, mostrado na legenda do gráfico; id e indice dizem de qual linha é, para trocar a cor
export type ValorIndicador = { chave: string; id: string; indice: number; nome: string; valor: number; cor: string };

type Parametros = {
  chartRef: RefObject<IChartApi | null>;
  dados: CandleComVolume[];
  // Indicadores ligados (exceto o Bollinger, que tem desenho próprio), na ordem do catálogo
  ids: string[];
  // Cor escolhida no painel de configuração para o RSI; os demais usam a cor padrão do catálogo
  corDoRsi: string;
  // Cores escolhidas pelo usuário para cada linha, que valem sobre as padrões
  coresSalvas: CoresDosIndicadores;
  // Parâmetros escolhidos pelo usuário; o que falta vem do catálogo
  parametrosSalvos: ParametrosSalvos;
  // Estilo escolhido por linha (tipo, traço, espessura, visibilidade) e por período
  estilosSalvos: EstilosSalvos;
  // Período de tempo do gráfico, para mostrar ou esconder cada indicador
  periodo: string;
  // Indicadores ligados que ficam fora do desenho (continuam na legenda)
  ocultos: string[];
};

const definicaoDe = (id: string): DefinicaoIndicador | undefined => CATALOGO_INDICADORES.find((definicao) => definicao.id === id);

const padroesDo = (id: string): ConfigDaLinha[] => tiposPadraoDoIndicador(definicaoDe(id)?.saidas ?? []).map(configPadrao);

// Cor de cada linha: a escolhida pelo usuário; sem escolha, o RSI usa a cor do painel de configuração e os demais, a padrão do catálogo
const corDaLinha = (id: string, indice: number, corDoRsi: string, coresSalvas: CoresDosIndicadores): string => {
  const padrao = id === 'rsi' ? corDoRsi : (definicaoDe(id)?.cores[indice] ?? COR_BANDA);
  return corDaLinhaDoIndicador(id, indice, coresSalvas, padrao);
};


// Aplica cor, traço, espessura, tipo e visibilidade a uma série já criada
const aplicarEstiloNaSerie = (serie: SerieIndicador, cor: string, tipo: TipoDeLinha, config: ConfigDaLinha, periodoVisivel: boolean) => {
  // Cada tipo de série aceita só as próprias opções; as que não se aplicam são ignoradas pelo gráfico
  serie.applyOptions({ ...aparenciaDaLinha({ ...config, tipo }), visible: config.visivel && periodoVisivel, color: cor, lineColor: cor } as never);
};

// Desenha os indicadores ligados: os sobrepostos no gráfico de preço e cada painel num espaço próprio, abaixo dele
export const useIndicadoresGrafico = ({ chartRef, dados, ids, corDoRsi, coresSalvas, parametrosSalvos, estilosSalvos, periodo, ocultos }: Parametros) => {
  const grupos = useRef(new Map<string, GrupoDeSeries>());
  // Quais séries existem, em que painel e de que tipo: quando muda, tudo é montado de novo
  const layoutRef = useRef('');
  const ultimosRef = useRef<ValorIndicador[]>([]);
  const [valores, setValores] = useState<ValorIndicador[]>([]);

  // A lista chega como array novo a cada render; a chave de texto evita recalcular sem motivo
  const chave = ids.filter((id) => !ocultos.includes(id)).join(',');
  const idsEstaveis = useMemo(() => (chave ? chave.split(',') : []), [chave]);

  // Parâmetros de cada indicador desenhado, como texto estável: a lista muda só quando um valor muda
  const chaveParametros = JSON.stringify(idsEstaveis.map((id) => [id, parametrosDoIndicador(id, parametrosSalvos)]));
  const parametrosEstaveis = useMemo(
    () => new Map<string, ParametrosIndicador>(JSON.parse(chaveParametros) as [string, ParametrosIndicador][]),
    [chaveParametros],
  );

  // Estilo de cada indicador desenhado: tipo, traço, espessura, visibilidade e períodos
  const estilos = useMemo(
    () => new Map<string, EstiloDoIndicador>(idsEstaveis.map((id) => [id, estiloDoIndicador(id, estilosSalvos, padroesDo(id))])),
    [idsEstaveis, estilosSalvos],
  );
  // Só os tipos de linha mudam o desenho (e exigem montar as séries de novo); traço e visibilidade não
  const chaveTipos = JSON.stringify(idsEstaveis.map((id) => [id, estilos.get(id)?.linhas.map((linha) => linha.tipo)]));
  const estilosRef = useRef(estilos);
  const coresRef = useRef({ corDoRsi, coresSalvas });

  // Estilos e cores atuais para o desenho, antes de qualquer efeito que os use
  useEffect(() => {
    estilosRef.current = estilos;
    coresRef.current = { corDoRsi, coresSalvas };
  }, [estilos, corDoRsi, coresSalvas]);

  // Cálculo e desenho: roda quando muda a lista, os dados, os tipos de linha ou alguma cor
  useEffect(() => {
    let cancelado = false;

    const sincronizar = (chart: IChartApi, resultados: Map<string, LinhaIndicador[]>) => {
      const mapa = grupos.current;
      const paineis = idsEstaveis.filter((id) => definicaoDe(id)?.local === 'painel');
      const tiposDe = (id: string): TipoDeLinha[] => estilosRef.current.get(id)?.linhas.map((linha) => linha.tipo) ?? [];
      const layout = idsEstaveis.map((id) => `${id}:${definicaoDe(id)?.local}:${resultados.get(id)?.length ?? 0}:${tiposDe(id).join('.')}`).join('|');

      if (layout !== layoutRef.current) {
        // Muda o conjunto: remove todas as séries e monta cada indicador no seu lugar
        mapa.forEach((grupo) => grupo.series.forEach((serie) => chart.removeSeries(serie)));
        mapa.clear();
        const total = paineis.length + 1;
        let guarda = 0;
        while (chart.panes().length < total && guarda++ < 20) chart.addPane(true);
        guarda = 0;
        while (chart.panes().length > total && guarda++ < 20) chart.removePane(chart.panes().length - 1);

        idsEstaveis.forEach((id) => {
          const linhas = resultados.get(id);
          if (!linhas) return;
          const painel = definicaoDe(id)?.local === 'painel' ? paineis.indexOf(id) + 1 : 0;
          const tipos = tiposDe(id);
          const series = linhas.map((_, i) => criarSerieDaLinha(chart, corDaLinha(id, i, corDoRsi, coresSalvas), tipos[i] ?? 'linha', painel) as SerieIndicador);
          mapa.set(id, { series, nomes: linhas.map((linha) => linha.nome), tipos });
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

      // Valores: atualiza as séries que já existem, com cor e estilo escolhidos
      idsEstaveis.forEach((id) => {
        const linhas = resultados.get(id);
        const grupo = mapa.get(id);
        if (!linhas || !grupo) return;
        grupo.series.forEach((serie, i) => {
          serie.setData(linhas[i].pontos as never);
          aplicarBaseDasColunas(serie, grupo.tipos[i] ?? 'linha', linhas[i].pontos as never, periodo);
        });
      });
      aplicarEstilos(mapa, estilosRef.current, periodo, coresRef.current);
      chart
        .panes()
        .slice(1)
        .forEach((painel) => painel.setStretchFactor(0.4));

      // Legenda: último valor de cada linha, enquanto o cursor não está sobre o gráfico
      const ultimos: ValorIndicador[] = [];
      idsEstaveis.forEach((id) => {
        resultados.get(id)?.forEach((linha, indice) => {
          const ultimo = linha.pontos.at(-1);
          if (ultimo)
            ultimos.push({
              chave: `${id}:${linha.nome}`,
              id,
              indice,
              nome: linha.nome,
              valor: ultimo.value,
              cor: corDaLinha(id, indice, corDoRsi, coresSalvas),
            });
        });
      });
      ultimosRef.current = ultimos;
      setValores(ultimos);
    };

    const chart = chartRef.current;
    if (!chart) return;
    const calcular = async () => {
      const resultados = new Map<string, LinhaIndicador[]>();
      for (const id of idsEstaveis) {
        const definicao = definicaoDe(id);
        if (!definicao) continue;
        const linhas = await calcularIndicador(id, dados, parametrosEstaveis.get(id) ?? definicao.parametros);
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
  }, [chartRef, idsEstaveis, dados, periodo, corDoRsi, coresSalvas, parametrosEstaveis, chaveTipos]);

  // Traço, espessura, visibilidade e período: mudam sem recalcular os valores
  useEffect(() => {
    aplicarEstilos(grupos.current, estilos, periodo, { corDoRsi, coresSalvas });
  }, [estilos, periodo, corDoRsi, coresSalvas]);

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
          if (dado && 'value' in dado)
            lista.push({
              chave: `${id}:${grupo.nomes[i]}`,
              id,
              indice: i,
              nome: grupo.nomes[i],
              valor: dado.value,
              cor: corDaLinha(id, i, corDoRsi, coresSalvas),
            });
        });
      });
      setValores(lista);
    };
    chart.subscribeCrosshairMove(aoMover);
    return () => chart.unsubscribeCrosshairMove(aoMover);
  }, [chartRef, corDoRsi, coresSalvas]);

  return valores;
};

// Aplica o estilo de cada linha desenhada: cor, traço, espessura, tipo e visibilidade no período atual
function aplicarEstilos(
  mapa: Map<string, GrupoDeSeries>,
  estilos: Map<string, EstiloDoIndicador>,
  periodoAtual: string,
  cores: { corDoRsi: string; coresSalvas: CoresDosIndicadores },
) {
  mapa.forEach((grupo, id) => {
    const estilo = estilos.get(id);
    if (!estilo) return;
    const periodoVisivel = estilo.periodos.includes(periodoAtual);
    grupo.series.forEach((serie, i) => {
      const config = estilo.linhas[i];
      if (!config) return;
      aplicarEstiloNaSerie(serie, corDaLinha(id, i, cores.corDoRsi, cores.coresSalvas), grupo.tipos[i] ?? 'linha', config, periodoVisivel);
    });
  });
}
