import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AreaSeries,
  BarSeries,
  BaselineSeries,
  CandlestickSeries,
  createChart,
  createSeriesMarkers,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  PriceScaleMode,
  type AutoscaleInfoProvider,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { Box, Flex, List, Stack, Text } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { toCandles, toVolumeBars } from '../../../lib/mercado/brapi';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { BandaPreenchida } from '../../../lib/graficos/bandaPreenchida';
import { CORES_DAS_LINHAS_PADRAO, mesclarCoresDasLinhas, type CoresDasLinhas } from '../../../lib/graficos/coresDasLinhas';
import type { CorDaLinhaNoSeletor } from '../SeletorIndicadores/types/SeletorIndicadores.types';
import { calculateBollinger, type Candle } from '../../../lib/graficos/bollinger';
import { tempoDoVencimento } from '../../../lib/graficos/vencimento';
import { diasDoVencimento } from '../../../lib/simulador/vencimentos';
import {
  COR_ALTA,
  COR_BAIXA,
  COR_PREENCHIMENTO_BANDA,
  COR_GRAFICO,
  COR_MEDIA,
  COR_MEDIA_50,
  COR_PETROLEO,
  COR_PRECO_ATUAL,
  COR_SERIES,
  COR_VENCIMENTO,
  FONTE_DO_GRAFICO,
} from '../../../lib/constants';
import { comAlpha } from '../../../lib/graficos/cores';
import { CarregandoBloco } from '../../molecules/CarregandoBloco/CarregandoBloco';
import { ListaDeTickers } from '../ListaDeTickers/ListaDeTickers';
import {
  LuCamera,
  LuChartArea,
  LuChartCandlestick,
  LuChartLine,
  LuChartNoAxesCombined,
  LuInfo,
  LuLayers,
  LuListChecks,
  LuMaximize,
  LuMinimize,
  LuMousePointerClick,
  LuScale,
  LuTriangleAlert,
} from 'react-icons/lu';
import { corDoValor, formatNumber, formatVolumeDoGrafico, formatoDePrecoDoGrafico, formatPercent, parseBR } from '../../../lib/formatacao/numbers';
import { windowInterval } from '../../../lib/graficos/chartWindow';
import { PERIODOS, PERIODO_PADRAO, periodoDe } from '../../../lib/graficos/periodos';
import { formatarHora, rotuloFuso } from '../../../lib/datas/relogio';
import { useAgora } from '../../../lib/datas/hooks/useAgora';
import { useTelaCheia } from './hooks/useTelaCheia';
import { useOrientacao } from '../../../lib/tela/hooks/useOrientacao';
import { useColorMode } from '../../../lib/tema/hooks/useColorMode';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { QuoteHeader } from '../../molecules/QuoteHeader/QuoteHeader';
import { ChartMenu } from '../../molecules/ChartMenu/ChartMenu';
import { BotaoBarra } from '../../atoms/BotaoBarra/BotaoBarra';
import { EditorDeParametros } from '../EditorDeParametros/EditorDeParametros';
import { chaveDaCorDaLinha, mesclarCoresDosIndicadores, type CoresDosIndicadores } from '../../../lib/indicadores/coresDosIndicadores';
import { usePersistido } from '../../../lib/persistencia/hooks/usePersistido';
import { useIndicadoresGrafico } from './hooks/useIndicadoresGrafico';
import { useSerieWti } from '../../../lib/petroleo/hooks/useSerieWti';
import { alinharWti } from '../../../lib/petroleo/wti';
import { SeletorIndicadores } from '../SeletorIndicadores/SeletorIndicadores';
import { LinhaDeIndicadorNoGrafico } from '../../molecules/LinhaDeIndicadorNoGrafico/LinhaDeIndicadorNoGrafico';
import { montarCoresDoSeletor } from './utils/coresDoSeletor';
import { LegendaDeIndicadores } from '../LegendaDeIndicadores/LegendaDeIndicadores';
import { EditorDeVolume } from '../EditorDeVolume/EditorDeVolume';
import type { ValoresDoVolume } from '../EditorDeVolume/types/EditorDeVolume.types';
import type { ValorDaLinha } from '../../molecules/LinhaDeIndicadorNoGrafico/types/LinhaDeIndicadorNoGrafico.types';
import { VALORES_PADRAO_DO_VOLUME } from '../EditorDeVolume/utils/valoresDoVolume';
import { BotaoRecolherLegenda } from '../../molecules/BotaoRecolherLegenda/BotaoRecolherLegenda';
import { BotaoDeConfiguracao } from '../../molecules/BotaoDeConfiguracao/BotaoDeConfiguracao';
import { mesclarOcultos, mesclarParametrosSalvos, parametrosDoIndicador } from '../../../lib/indicadores/configuracaoDosIndicadores';
import { CHAVE_ESTILOS_INDICADORES, configPadrao, estiloDoIndicador, montarEstiloDoEditor, TODOS_OS_TIPOS, type ConfigDaLinha, type EstiloDoIndicador, type EstilosSalvos } from '../../../lib/indicadores/estiloDasLinhas';
import { aparenciaDaLinha } from './utils/aparenciaDasLinhas';
import { aplicarBaseDasColunas, criarSerieDaLinha, opcoesDeCor, type SerieDaLinha } from './utils/criarSerieDaLinha';
import { mapearEscalaDoPetroleo, type EstadoDaSincronia } from '../../../lib/graficos/escalaVinculada';
import { INITIAL_OPERATIONS, CHAVE_OPERACOES, type Operacao } from '../../../lib/financas/operations';
import { ContextoValoresSimulacao } from '../../../lib/simulador/valoresSimulacao';
import {
  rotuloDoEixo,
  marcadoresDeOperacoes,
  niveisDaFaixa,
  niveisDaFaixa52Semanas,
  niveisDaOpcao,
  niveisDaCompra,
  rotuloDaOpcao,
  rotuloDoVencimento,
  rotuloNoEixoVisivel,
  type Nivel,
} from '../../../lib/graficos/graficoRecursos';
import { aplicarCotacaoDoDia } from '../../../lib/graficos/cotacaoDoDia';
import { inicioDoUltimoDia } from '../../../lib/graficos/sessao';
import { useSerieDoIntervalo } from '../../../lib/mercado/hooks/useSerieDoIntervalo';
import { INTERVALO_PADRAO, intervaloDe } from '../../../lib/mercado/intervalos';
import { SeletorDeTempo } from '../../molecules/SeletorDeTempo/SeletorDeTempo';
import {
  CAMADAS_PADRAO,
  CHAVE_CAMADAS,
  CHAVE_VOLUME,
  CHAVE_CORES_DAS_LINHAS,
  CHAVE_CORES_DOS_INDICADORES,
  CHAVE_INDICADORES_OCULTOS,
  CHAVE_PARAMETROS_DOS_INDICADORES,
  chaveDaCamada,
  idsDesenhadosNoGrafico,
  idsIndicadoresLigados,
  type CamadasGrafico,
  type VelaLegenda,
  type Legenda,
  type TipoGrafico,
  type EscalaPreco,
  type SeriePreco,
} from './types/BollingerChart.types';

// Candle sob o cursor (ou o último), com a variação em relação ao fechamento anterior

const TIPOS_GRAFICO: { valor: TipoGrafico; label: string; icone: ReactNode }[] = [
  { valor: 'candles', label: 'Candles', icone: <LuChartCandlestick /> },
  { valor: 'barras', label: 'Barras', icone: <LuChartNoAxesCombined /> },
  { valor: 'linha', label: 'Linha', icone: <LuChartLine /> },
  { valor: 'area', label: 'Área', icone: <LuChartArea /> },
  { valor: 'baseline', label: 'Strike', icone: <LuScale /> },
];

const ESCALAS: { valor: EscalaPreco; label: string }[] = [
  { valor: 'normal', label: 'Linear' },
  { valor: 'log', label: 'Log' },
  { valor: 'percentual', label: '%' },
  { valor: 'indexado', label: 'Base 100' },
];

const MODO_ESCALA: Record<EscalaPreco, PriceScaleMode> = {
  normal: PriceScaleMode.Normal,
  log: PriceScaleMode.Logarithmic,
  percentual: PriceScaleMode.Percentage,
  indexado: PriceScaleMode.IndexedTo100,
};

// Cria a série principal conforme o tipo escolhido; a base da linha Strike é o strike, ou o último fechamento
const criarSerie = (chart: IChartApi, tipo: TipoGrafico, velas: Candle[], autoscale: AutoscaleInfoProvider, base: number): SeriePreco => {
  const extra = { autoscaleInfoProvider: autoscale };
  const porFechamento = velas.map((c) => ({ time: c.time as UTCTimestamp, value: c.close }));
  if (tipo === 'barras') {
    const s = chart.addSeries(BarSeries, { upColor: COR_ALTA, downColor: COR_BAIXA, priceLineColor: COR_PRECO_ATUAL, ...extra });
    s.setData(velas as never);
    return s as unknown as SeriePreco;
  }
  if (tipo === 'linha') {
    const s = chart.addSeries(LineSeries, {
      color: COR_SERIES[2],
      lineWidth: 2,
      priceLineVisible: false,
      priceFormat: formatoDePrecoDoGrafico,
      ...extra,
    });
    s.setData(porFechamento as never);
    return s as unknown as SeriePreco;
  }
  if (tipo === 'area') {
    const s = chart.addSeries(AreaSeries, {
      lineColor: COR_SERIES[2],
      topColor: comAlpha(COR_SERIES[2], 0.35),
      bottomColor: comAlpha(COR_SERIES[2], 0.02),
      lineWidth: 2,
      priceLineVisible: false,
      ...extra,
    });
    s.setData(porFechamento as never);
    return s as unknown as SeriePreco;
  }
  if (tipo === 'baseline') {
    const s = chart.addSeries(BaselineSeries, {
      baseValue: { type: 'price', price: base },
      topLineColor: COR_ALTA,
      topFillColor1: comAlpha(COR_ALTA, 0.25),
      topFillColor2: comAlpha(COR_ALTA, 0.02),
      bottomLineColor: COR_BAIXA,
      bottomFillColor1: comAlpha(COR_BAIXA, 0.02),
      bottomFillColor2: comAlpha(COR_BAIXA, 0.25),
      lineWidth: 2,
      priceLineVisible: false,
      ...extra,
    });
    s.setData(porFechamento as never);
    return s as unknown as SeriePreco;
  }
  const s = chart.addSeries(CandlestickSeries, {
    upColor: COR_ALTA,
    downColor: COR_BAIXA,
    priceLineColor: COR_PRECO_ATUAL,
    borderUpColor: COR_ALTA,
    borderDownColor: COR_BAIXA,
    wickUpColor: COR_ALTA,
    wickDownColor: COR_BAIXA,
    ...extra,
  });
  s.setData(velas as never);
  return s as unknown as SeriePreco;
};

const fmt = (v?: number) => (v === undefined ? '-' : formatNumber(v, 2));
// Superior, média e inferior de uma banda na legenda; vazio enquanto não há dado
// Valores da banda, cada um com a cor da sua linha (banda, média ou banda de 1 desvio)
const valoresDaBanda = (
  sup: number | undefined,
  med: number | undefined,
  inf: number | undefined,
  corBanda: string,
  corMedia: string,
): ValorDaLinha[] =>
  sup === undefined
    ? []
    : [
        { texto: fmt(sup), cor: corBanda },
        { texto: fmt(med), cor: corMedia },
        { texto: fmt(inf), cor: corBanda },
      ];

// Dados do candle no índice, com variação sobre o fechamento do candle anterior
const velaComVariacao = (velas: Candle[], indice: number): VelaLegenda | undefined => {
  const v = velas[indice];
  if (!v) return undefined;
  const anterior = velas[indice - 1]?.close;
  const variacao = anterior === undefined ? undefined : v.close - anterior;
  return {
    open: v.open,
    high: v.high,
    low: v.low,
    close: v.close,
    variacao,
    variacaoPercentual: variacao === undefined || !anterior ? undefined : (variacao / anterior) * 100,
  };
};

// Distância máxima, em dias, entre o último candle e o vencimento para a janela de tempo chegar até ele
const DIAS_ATE_VENCIMENTO_NA_JANELA = 45;
// Folga em pixels à direita quando o vencimento fica além dos dados: o marcador do vencimento precisa de espaço para o texto
const MARGEM_APOS_VENCIMENTO_PX = 80;

// Período e desvios padrão das bandas de Bollinger, vindos do catálogo de indicadores
const PADRAO_DA_BANDA = parametrosDoIndicador('bollinger', {});
// Padrão de cada linha das bandas, na ordem 2 desvios, média e 1 desvio: a banda de 1 desvio é pontilhada, como sempre foi
const PADROES_DAS_BANDAS: ConfigDaLinha[] = [configPadrao('linha'), configPadrao('linha'), { ...configPadrao('linha'), estilo: 'pontilhado' }];

const BollingerChart = () => {
  const divRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<{
    candles?: SeriePreco;
    superior?: ISeriesApi<'Line'>;
    media?: ISeriesApi<'Line'>;
    inferior?: ISeriesApi<'Line'>;
    // Banda de 1 desvio, em linha pontilhada, sem preenchimento
    superior1?: ISeriesApi<'Line'>;
    inferior1?: ISeriesApi<'Line'>;
    volume?: ISeriesApi<'Histogram'>;
    banda?: BandaPreenchida;
    media50?: ISeriesApi<'Line'>;
    vencimento?: ISeriesApi<'Line'>;
    petroleo?: SerieDaLinha;
  }>({});

  const { modo } = useColorMode();
  const { simbolo, historico, cotacao } = useMercado();
  // Período escolhido define a janela visível e o tamanho dos candles; o diário vem do histórico global, os demais são buscados à parte
  const [periodoDeTempo, setPeriodoDeTempo] = useState(PERIODO_PADRAO.valor);
  const { janela, intervalo } = periodoDe(periodoDeTempo);
  const serieIntervalo = useSerieDoIntervalo(simbolo, intervalo, cotacao !== null);
  const ehDiario = intervalo === INTERVALO_PADRAO;
  const ehIntradiario = intervaloDe(intervalo).intradiario;
  const precos = ehDiario ? historico.dados : (serieIntervalo.data ?? null);
  const carregando = ehDiario ? historico.carregando : serieIntervalo.isPending;
  const erroDoIntervalo = !ehDiario && serieIntervalo.isError;
  const dados = useMemo(() => (precos ? (toCandles(precos) as Candle[]) : []), [precos]);
  // Histórico com a barra do pregão atualizada pelo preço da cotação (o histórico só é buscado uma vez por dia)
  // A barra do pregão só se aplica ao diário: os candles intradiários já vêm com o preço atual
  const dadosVivos = useMemo(() => (ehDiario ? aplicarCotacaoDoDia(dados, cotacao) : dados), [ehDiario, dados, cotacao]);
  const [periodo, setPeriodo] = useState('');
  const [desvios, setDesvios] = useState('');
  const [tipo, setTipo] = useState<TipoGrafico>('candles');
  const [escala, setEscala] = useState<EscalaPreco>('normal');
  const [fixado, setFixado] = useState(false);
  // Legenda recolhida: esconde as linhas de indicadores e bandas, deixando só o botão com a contagem
  const [legendaRecolhida, setLegendaRecolhida] = useState(false);
  // Preferências do volume escolhidas no editor; a cor pela barra anterior começa desligada
  const [volumeSalvo, setVolumeSalvo] = usePersistido<{ corPelaBarra?: boolean }>(CHAVE_VOLUME, {});
  const corPelaBarra = volumeSalvo.corPelaBarra === true;
  const [editorVolumeAberto, setEditorVolumeAberto] = useState(false);
  // Volume e cor de cada barra por horário, para a legenda
  const volumesRef = useRef<Map<number, { valor: number; alta: boolean }>>(new Map());
  const fixadoRef = useRef(false);
  const linhasRef = useRef<IPriceLine[]>([]);
  const marcadoresRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const marcadorVencimentoRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  // Dia do vencimento e ticker do simulador: o eixo do tempo mostra o ticker junto da data desse dia
  const rotuloVencimentoRef = useRef<{ time: number; ticker: string } | null>(null);
  const niveisRef = useRef<Nivel[]>([]);
  const [operacoes] = usePersistido<Operacao[]>(CHAVE_OPERACOES, INITIAL_OPERATIONS);
  // Camadas opcionais, ligadas pelo menu de opções e lembradas no navegador
  const [camadasSalvas, setCamadas] = usePersistido<CamadasGrafico>(CHAVE_CAMADAS, CAMADAS_PADRAO);
  // Camadas que não estão na escolha salva (ex.: bandas em versões antigas) usam o padrão
  const camadas: CamadasGrafico = { ...CAMADAS_PADRAO, ...camadasSalvas };
  const alterarCamada = (chave: keyof CamadasGrafico, marcado: boolean) => setCamadas({ ...camadas, [chave]: marcado });
  // Ids dos indicadores ligados; o seletor e o gráfico leem daqui
  const idsLigados = idsIndicadoresLigados(camadas);
  const idsNoGrafico = idsDesenhadosNoGrafico(camadas);
  // Liga ou desliga um indicador: os cinco antigos têm chave própria; os demais ficam na lista `indicadores`
  const alterarIndicador = (id: string, marcado: boolean) => {
    const chave = chaveDaCamada(id);
    if (chave) {
      alterarCamada(chave, marcado);
      return;
    }
    setCamadas({ ...camadas, indicadores: marcado ? [...camadas.indicadores, id] : camadas.indicadores.filter((atual) => atual !== id) });
  };
  const [coresSalvas, setCoresSalvas] = usePersistido<Partial<CoresDasLinhas>>(CHAVE_CORES_DAS_LINHAS, {});
  const cores = useMemo(() => mesclarCoresDasLinhas(coresSalvas), [coresSalvas]);
  const alterarCor = (chave: keyof CoresDasLinhas, cor: string) => setCoresSalvas({ ...coresSalvas, [chave]: cor });
  // Cor de cada linha de indicador, escolhida na legenda; sem escolha, vale a padrão do catálogo
  const [coresIndicadoresSalvas, setCoresIndicadores] = usePersistido<CoresDosIndicadores>(CHAVE_CORES_DOS_INDICADORES, {});
  const coresIndicadores = useMemo(() => mesclarCoresDosIndicadores(coresIndicadoresSalvas), [coresIndicadoresSalvas]);
  const alterarCorDoIndicador = (id: string, indice: number, cor: string) =>
    setCoresIndicadores({ ...coresIndicadores, [chaveDaCorDaLinha(id, indice)]: cor });
  const coresDoSeletor = montarCoresDoSeletor(cores, coresIndicadores, alterarCor, alterarCorDoIndicador);
  // Ok do editor grava as cores de uma vez, na mesma ordem das linhas; chamar um callback por linha perderia escolhas
  const salvarCoresDoIndicador = (id: string, novas: string[]) => {
    const proximas = { ...coresIndicadores };
    novas.forEach((cor, indice) => {
      proximas[chaveDaCorDaLinha(id, indice)] = cor;
    });
    setCoresIndicadores(proximas);
  };
  // Parâmetros de cada indicador, escolhidos na legenda; o que falta vem do catálogo
  const [parametrosGuardados, setParametrosGuardados] = usePersistido<unknown>(CHAVE_PARAMETROS_DOS_INDICADORES, {});
  const parametrosSalvos = useMemo(() => mesclarParametrosSalvos(parametrosGuardados), [parametrosGuardados]);
  const alterarParametro = (id: string, chave: string, valor: number) =>
    setParametrosGuardados({ ...parametrosSalvos, [id]: { ...parametrosDoIndicador(id, parametrosSalvos), [chave]: valor } });
  const salvarParametrosDoIndicador = (id: string, valores: Record<string, number>) =>
    setParametrosGuardados({ ...parametrosSalvos, [id]: { ...parametrosDoIndicador(id, parametrosSalvos), ...valores } });
  // Estilo de cada indicador: tipo, traço, espessura e visibilidade de cada linha, e os períodos em que aparece
  const [estilosSalvos, setEstilosSalvos] = usePersistido<EstilosSalvos>(CHAVE_ESTILOS_INDICADORES, {});
  const salvarEstiloDoIndicador = (id: string, estilo: EstiloDoIndicador) =>
    setEstilosSalvos({ ...estilosSalvos, [id]: { linhas: estilo.linhas, periodos: estilo.periodos } });
  // Estilo das bandas (2 desvios, média e 1 desvio) e do petróleo, já com o padrão de cada linha
  const estiloBandas = useMemo(() => estiloDoIndicador('bollinger', estilosSalvos, PADROES_DAS_BANDAS), [estilosSalvos]);
  const estiloPetroleo = useMemo(() => estiloDoIndicador('petroleo', estilosSalvos, [configPadrao('linha')]), [estilosSalvos]);
  const tipoPetroleo = estiloPetroleo.linhas[0].tipo;
  // Indicadores ligados escondidos do gráfico: continuam na legenda e contam no limite
  const [ocultosGuardados, setOcultosGuardados] = usePersistido<unknown>(CHAVE_INDICADORES_OCULTOS, []);
  const ocultos = useMemo(() => mesclarOcultos(ocultosGuardados), [ocultosGuardados]);
  const alternarOculto = (id: string) => setOcultosGuardados(ocultos.includes(id) ? ocultos.filter((item) => item !== id) : [...ocultos, id]);
  const { valores } = useContext(ContextoValoresSimulacao);
  // Strike e prêmio do simulador valem para o gráfico só quando o ativo do simulador é o que está no gráfico
  // Faixa esperada até o vencimento usa a volatilidade e os dias úteis do simulador, com o último fechamento como preço
  const minima52 = cotacao?.minima52 ?? null;
  const maxima52 = cotacao?.maxima52 ?? null;
  const faixaLigada = camadas.faixa;
  const faixa52Ligada = camadas.faixa52;
  const vencimentoLigado = camadas.vencimento;
  // Petróleo WTI da EIA: linha de comparação em escala própria, alinhada às datas dos candles
  const serieWti = useSerieWti(camadas.petroleo);
  const linhaWti = useMemo(() => alinharWti(serieWti.data ?? [], dadosVivos), [serieWti.data, dadosVivos]);
  // Strike e equilíbrio da opção do simulador, nas cores escolhidas no modal de indicadores
  const simboloDoSimulador = !!simbolo && valores.ativo.trim().toUpperCase() === simbolo;
  const niveisDaOpcaoNoGrafico = useMemo(
    () =>
      simboloDoSimulador
        ? niveisDaOpcao(parseBR(valores.strike), parseBR(valores.premio), rotuloDaOpcao(valores.codigo, valores.premio), {
            strike: cores.strike,
            equilibrio: cores.equilibrio,
          })
        : [],
    [simboloDoSimulador, valores.strike, valores.premio, valores.codigo, cores.strike, cores.equilibrio],
  );
  // Strike da compra de proteção da trava, na mesma regra: só quando o ativo do simulador é o do gráfico
  const niveisDaCompraNoGrafico = useMemo(
    () => (simboloDoSimulador ? niveisDaCompra(parseBR(valores.compraStrike), '', cores.compraStrike) : []),
    [simboloDoSimulador, valores.compraStrike, cores.compraStrike],
  );
  const niveis = useMemo(() => {
    const ultimo = dados[dados.length - 1]?.close ?? 0;
    const faixa = simboloDoSimulador && faixaLigada ? niveisDaFaixa(ultimo, parseBR(valores.vol) / 100, diasDoVencimento(valores.venc)) : [];
    const semanas = faixa52Ligada ? niveisDaFaixa52Semanas(minima52, maxima52) : [];
    return [...niveisDaOpcaoNoGrafico, ...niveisDaCompraNoGrafico, ...faixa, ...semanas];
  }, [
    simboloDoSimulador,
    niveisDaOpcaoNoGrafico,
    niveisDaCompraNoGrafico,
    valores.vol,
    valores.venc,
    dados,
    faixaLigada,
    faixa52Ligada,
    minima52,
    maxima52,
  ]);
  // Cor de uma linha da opção no modal: a cor atual, a padrão e a troca que grava a escolha
  const corDaOpcao = (chave: 'strike' | 'equilibrio' | 'compraStrike', nome: string): CorDaLinhaNoSeletor => ({
    nome,
    cor: cores[chave],
    padrao: CORES_DAS_LINHAS_PADRAO[chave],
    onMudar: (c: string) => alterarCor(chave, c),
  });
  // Linhas da opção no modal de indicadores: aparecem só quando o gráfico mostra strike ou equilíbrio
  const coresDasOpcoes: CorDaLinhaNoSeletor[] = [
    ...(niveisDaOpcaoNoGrafico.some((n) => n.label === 'Strike') ? [corDaOpcao('strike', 'Strike')] : []),
    ...(niveisDaOpcaoNoGrafico.some((n) => n.label === 'Equilíbrio') ? [corDaOpcao('equilibrio', 'Equilíbrio')] : []),
    ...(niveisDaCompraNoGrafico.length > 0 ? [corDaOpcao('compraStrike', 'Strike da compra')] : []),
  ];
  // Vencimento do simulador no tempo dos candles; nulo quando o ativo do simulador não é o do gráfico
  const vencimentoNoGrafico = useMemo(
    () => (vencimentoLigado && simbolo && valores.ativo.trim().toUpperCase() === simbolo ? tempoDoVencimento(valores.venc) : null),
    [simbolo, valores, vencimentoLigado],
  );
  // Janela atual para as rotinas que rodam fora de um clique (ex.: chegada de dados novos)
  const janelaAtualRef = useRef(janela);
  // Candles intradiários mostram data e hora no eixo; o diário, só a data
  const intradiarioRef = useRef(false);
  const [legenda, setLegenda] = useState<Legenda>({});
  // Texto da linha do WTI: o valor sob o cursor, ou o último valor quando o cursor sai do gráfico
  const valorWti = legenda.petroleo ? `${fmt(legenda.petroleo.value)} US$/bbl` : undefined;
  const textoWti = serieWti.isError
    ? `Erro: ${serieWti.error instanceof Error ? serieWti.error.message : 'falha na consulta'}`
    : (valorWti ?? 'Carregando…');
  const petroleoPorTempo = useMemo(() => new Map(linhaWti.map((ponto) => [ponto.time, ponto])), [linhaWti]);
  const petroleoPorTempoRef = useRef(petroleoPorTempo);
  // Valores da última barra: a legenda mostra estes quando o cursor não está sobre o gráfico
  const ultimaLegendaRef = useRef<Legenda>({});
  const agora = useAgora();
  const molduraRef = useRef<HTMLDivElement>(null);
  const { telaCheia, alternarTelaCheia } = useTelaCheia(molduraRef);
  const paisagem = useOrientacao();
  // Na horizontal, fora da tela cheia, o botão de tela cheia fica destacado como sugestão
  const sugerirTelaCheia = paisagem && !telaCheia;
  const [painelParametrosAberto, setPainelParametrosAberto] = useState(false);
  const [painelPetroleoAberto, setPainelPetroleoAberto] = useState(false);
  // Cor da banda de 1 desvio, usada pela linha da legenda e pelo seletor de camadas
  const coresBandaUm = [
    {
      nome: 'Banda de 1 desvio',
      cor: cores.bandaUmDesvio,
      padrao: CORES_DAS_LINHAS_PADRAO.bandaUmDesvio,
      onMudar: (c: string) => alterarCor('bandaUmDesvio', c),
    },
  ];
  // Cores das bandas no editor de parâmetros: 2 desvios, média e 1 desvio, na ordem da legenda
  const coresDasBandas = [...coresDoSeletor.bollinger, ...coresBandaUm];
  const salvarCoresDasBandas = ([bandaDoisDesvios, media, bandaUmDesvio]: string[]) =>
    setCoresSalvas({ ...coresSalvas, bandaDoisDesvios, media, bandaUmDesvio });
  // Engrenagem das linhas de banda: abre o editor de período, desvios e cores
  const botaoParametros = <BotaoDeConfiguracao dica="Período e desvios" rotulo="Período e desvios" onClick={() => setPainelParametrosAberto(true)} />;
  const coresDoPetroleo = [{ nome: 'Petróleo WTI', cor: cores.petroleo, padrao: CORES_DAS_LINHAS_PADRAO.petroleo, onMudar: (c: string) => alterarCor('petroleo', c) }];
  const botaoPetroleo = <BotaoDeConfiguracao dica="Cor da linha" rotulo="Cor da linha do petróleo" onClick={() => setPainelPetroleoAberto(true)} />;
  // Engrenagem da linha de volume: abre o editor do volume
  const botaoEditorVolume = <BotaoDeConfiguracao dica="Editar volume" rotulo="Editar volume" onClick={() => setEditorVolumeAberto(true)} />;
  const [seletorAberto, setSeletorAberto] = useState(false);

  const dadosRef = useRef<Candle[]>([]);
  // Tempo da última barra para a qual a janela já seguiu o preço atual (evita rolar a cada atualização)
  const barraComJanelaRef = useRef<number | null>(null);

  // Cria o gráfico uma vez e o destrói ao sair da página
  useEffect(() => {
    if (!divRef.current) return;
    const chart = createChart(divRef.current, {
      autoSize: true,
      layout: { background: { color: 'transparent' }, ...FONTE_DO_GRAFICO },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: { style: LineStyle.Dashed },
        horzLine: { style: LineStyle.Dashed },
      },
      localization: { locale: 'pt-BR', dateFormat: 'dd/MM/yyyy' },
      timeScale: { rightOffset: 6, tickMarkFormatter: (time: Time) => rotuloDoEixo(time, intradiarioRef.current, rotuloVencimentoRef.current) },
    });
    // Candles ocupam a parte de cima; o volume fica numa faixa embaixo
    chart.priceScale('right').applyOptions({ scaleMargins: { top: 0.06, bottom: 0.26 } });
    const linha = { lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: true, priceFormat: formatoDePrecoDoGrafico };
    seriesRef.current = {
      superior: chart.addSeries(LineSeries, { ...linha, color: COR_BAIXA }),
      media: chart.addSeries(LineSeries, { ...linha, color: COR_MEDIA }),
      inferior: chart.addSeries(LineSeries, { ...linha, color: COR_ALTA }),
      superior1: chart.addSeries(LineSeries, { ...linha, lineStyle: LineStyle.Dotted, color: COR_BAIXA }),
      inferior1: chart.addSeries(LineSeries, { ...linha, lineStyle: LineStyle.Dotted, color: COR_ALTA }),
      volume: chart.addSeries(HistogramSeries, {
        // Volume com uma letra só (ex.: 20,9M)
        priceFormat: { type: 'custom', formatter: formatVolumeDoGrafico, minMove: 1 },
        priceScaleId: 'volume',
        // O último volume aparece no eixo de preço, embaixo, na faixa do volume
        lastValueVisible: true,
        priceLineVisible: false,
      }),
      banda: new BandaPreenchida(COR_PREENCHIMENTO_BANDA),
    };
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
    // Média de 50 dias e linha de vencimento na área principal; RSI numa área própria, embaixo
    seriesRef.current.media50 = chart.addSeries(LineSeries, { ...linha, color: COR_MEDIA_50 });
    seriesRef.current.vencimento = chart.addSeries(LineSeries, {
      lineVisible: false,
      pointMarkersVisible: false,
      lastValueVisible: false,
      priceLineVisible: false,
    });
    // Petróleo WTI numa escala própria (US$ por barril), sem misturar com o preço da ação
    seriesRef.current.superior?.attachPrimitive(seriesRef.current.banda as BandaPreenchida);

    // Valores de cada linha de banda no ponto do cursor (ou do clique)
    const legendaNoPonto = (param: MouseEventParams<Time>): Legenda => {
      const valor = (s?: ISeriesApi<'Line'> | ISeriesApi<'Histogram'>) => {
        const p = s && param.seriesData.get(s);
        return p && 'value' in p ? (p.value as number) : undefined;
      };
      const indice = dadosRef.current.findIndex((c) => c.time === param.time);
      const petroleo = petroleoPorTempoRef.current.get(param.time as number);
      return {
        sup: valor(seriesRef.current.superior),
        med: valor(seriesRef.current.media),
        inf: valor(seriesRef.current.inferior),
        sup1: valor(seriesRef.current.superior1),
        inf1: valor(seriesRef.current.inferior1),
        vela: indice >= 0 ? velaComVariacao(dadosRef.current, indice) : undefined,
        volume: volumesRef.current.get(param.time as number)?.valor,
        volumeAlta: volumesRef.current.get(param.time as number)?.alta,
        petroleo,
      };
    };
    chart.subscribeCrosshairMove((param) => {
      if (fixadoRef.current) return;
      if (param.time !== undefined) setLegenda(legendaNoPonto(param));
      else setLegenda(ultimaLegendaRef.current);
    });
    // Clique num candle fixa a legenda naquele dia; novo clique libera o cursor
    chart.subscribeClick((param) => {
      if (param.time === undefined) return;
      fixadoRef.current = !fixadoRef.current;
      setFixado(fixadoRef.current);
      setLegenda(fixadoRef.current ? legendaNoPonto(param) : ultimaLegendaRef.current);
    });
    chartRef.current = chart;
    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  // Petróleo recriado quando muda o tipo (linha, área, colunas); dados e cores são reaplicados pelos efeitos seguintes
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    if (seriesRef.current.petroleo) chart.removeSeries(seriesRef.current.petroleo);
    seriesRef.current.petroleo = criarSerieDaLinha(chart, COR_PETROLEO, tipoPetroleo, 0, { priceScaleId: 'petroleo', priceFormat: { type: 'price', precision: 2, minMove: 0.01 } });
    chart.priceScale('petroleo').applyOptions({ scaleMargins: { top: 0.06, bottom: 0.26 } });
  }, [tipoPetroleo]);

  // Série principal: recriada quando muda o tipo ou os dados; o ajuste de escala considera os níveis da opção
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const s = seriesRef.current;
    if (s.candles) chart.removeSeries(s.candles);
    linhasRef.current = [];
    marcadoresRef.current = null;
    const provedorEscala: AutoscaleInfoProvider = (original) => {
      const info = original();
      const precos = niveisRef.current.map((n) => n.preco);
      if (!info || !info.priceRange || precos.length === 0) return info;
      return {
        ...info,
        priceRange: { minValue: Math.min(info.priceRange.minValue, ...precos), maxValue: Math.max(info.priceRange.maxValue, ...precos) },
      };
    };
    const base = niveisRef.current[0]?.preco ?? dados[dados.length - 1]?.close ?? 0;
    s.candles = criarSerie(chart, tipo, dados, provedorEscala, base);
  }, [tipo, dados]);

  // Linhas de strike e equilíbrio, operações marcadas no gráfico e base da linha Strike
  useEffect(() => {
    const serie = seriesRef.current.candles;
    if (!serie) return;
    niveisRef.current = niveis;
    for (const linhaAntiga of linhasRef.current) serie.removePriceLine(linhaAntiga);
    linhasRef.current = niveis.map((n) =>
      serie.createPriceLine({
        price: n.preco,
        color: n.cor,
        lineWidth: 1,
        lineStyle: n.estilo === 'dashed' ? LineStyle.Dashed : LineStyle.Solid,
        axisLabelVisible: rotuloNoEixoVisivel(n, telaCheia),
        title: n.titulo ?? n.label,
      }),
    );
    if (tipo === 'baseline') {
      const base = niveis[0]?.preco ?? dados[dados.length - 1]?.close ?? 0;
      serie.applyOptions({ baseValue: { type: 'price', price: base } });
    }
    if (!marcadoresRef.current) marcadoresRef.current = createSeriesMarkers(serie, []);
    marcadoresRef.current.setMarkers(
      // Puts em verde (fora das cores das bandas e dos candles); dias vizinhos alternam acima e abaixo para os textos não se encostarem
      (() => {
        const marcacoes = marcadoresDeOperacoes(operacoes, dados, simbolo);
        const dias = [...new Set(marcacoes.map((m) => m.time))];
        return marcacoes.map((m) => ({
          time: m.time as UTCTimestamp,
          position: dias.indexOf(m.time) % 2 === 0 ? 'aboveBar' : 'belowBar',
          shape: 'arrowDown',
          color: COR_SERIES[2],
          text: m.texto,
        }));
      })(),
    );
  }, [tipo, dados, niveis, operacoes, simbolo, telaCheia]);

  // Linha do último preço nas velas, na cor escolhida no modal de indicadores
  useEffect(() => {
    seriesRef.current.candles?.applyOptions({ priceLineColor: cores.precoAtual });
  }, [cores.precoAtual, tipo, dados]);

  // Cores do gráfico conforme o modo claro ou escuro
  useEffect(() => {
    const c = COR_GRAFICO[modo];
    chartRef.current?.applyOptions({
      layout: { textColor: c.texto },
      grid: { vertLines: { color: c.grade }, horzLines: { color: c.grade } },
      rightPriceScale: { borderColor: c.grade },
      timeScale: { borderColor: c.grade },
    });
  }, [modo]);

  // Modo da escala de preço: linear, logarítmica, percentual ou base 100
  useEffect(() => {
    chartRef.current?.applyOptions({ rightPriceScale: { mode: MODO_ESCALA[escala] } });
  }, [escala]);

  // Cor escolhida da linha do WTI, aplicada à série já criada
  useEffect(() => {
    seriesRef.current.petroleo?.applyOptions(opcoesDeCor(tipoPetroleo, cores.petroleo) as never);
  }, [cores.petroleo, tipoPetroleo]);

  // Valores do WTI por candle, lidos pela legenda ao passar o cursor
  useEffect(() => {
    petroleoPorTempoRef.current = petroleoPorTempo;
  }, [petroleoPorTempo]);

  // Bandas: recalculadas com o período e os desvios digitados
  useEffect(() => {
    const s = seriesRef.current;
    dadosRef.current = dadosVivos;
    if (!s.superior || dadosVivos.length === 0) return;
    const p = Math.max(2, Math.round(parseBR(periodo)) || PADRAO_DA_BANDA.periodo);
    const k = Math.max(0.1, parseBR(desvios) || PADRAO_DA_BANDA.desvios);
    const bandas = calculateBollinger(dadosVivos, p, k);
    const bandasDeUm = calculateBollinger(dadosVivos, p, 1);
    // Cada linha aparece se o indicador estiver ligado, não ocultado, marcado no estilo e no período atual
    const bandasNoPeriodo = estiloBandas.periodos.includes(periodoDeTempo);
    const linhaDasBandasVisivel = (indice: number) => bandasNoPeriodo && estiloBandas.linhas[indice].visivel;
    const exibirBandas = camadas.bandas && !ocultos.includes('bollinger') && linhaDasBandasVisivel(0);
    const exibirMedia = camadas.bandas && !ocultos.includes('bollinger') && linhaDasBandasVisivel(1);
    const exibirBandaUm = camadas.bandaUm && !ocultos.includes('bandaUm') && linhaDasBandasVisivel(2);
    const exibirPetroleo = camadas.petroleo && !ocultos.includes('petroleo') && estiloPetroleo.periodos.includes(periodoDeTempo) && estiloPetroleo.linhas[0].visivel;
    s.superior1?.setData((exibirBandaUm ? bandasDeUm.superior : []) as never);
    s.inferior1?.setData((exibirBandaUm ? bandasDeUm.inferior : []) as never);
    s.superior.setData((exibirBandas ? bandas.superior : []) as never);
    s.media?.setData((exibirMedia ? bandas.media : []) as never);
    s.inferior?.setData((exibirBandas ? bandas.inferior : []) as never);
    s.banda?.setDados(exibirBandas ? bandas.superior : [], exibirBandas ? bandas.inferior : []);
    s.media50?.setData((camadas.media50 ? calculateBollinger(dadosVivos, 50, 0).media : []) as never);
    s.petroleo?.setData((exibirPetroleo ? linhaWti : []) as never);
    aplicarBaseDasColunas(s.petroleo, tipoPetroleo, exibirPetroleo ? linhaWti : [], periodo);
    // Parada, a legenda mostra os valores da última barra; ao passar o cursor, mostra os da barra apontada
    const ultimo = dadosVivos.length - 1;
    ultimaLegendaRef.current = {
      petroleo: linhaWti.at(-1),
      sup: bandas.superior.at(-1)?.value,
      med: bandas.media.at(-1)?.value,
      inf: bandas.inferior.at(-1)?.value,
      sup1: exibirBandaUm ? bandasDeUm.superior.at(-1)?.value : undefined,
      inf1: exibirBandaUm ? bandasDeUm.inferior.at(-1)?.value : undefined,
      vela: ultimo >= 0 ? velaComVariacao(dadosVivos, ultimo) : undefined,
      // Sem volume da barra no histórico (pregão de hoje), usa o volume do dia da cotação no gráfico diário
      volume:
        ultimo >= 0 ? (volumesRef.current.get(dadosVivos[ultimo].time)?.valor ?? (ehDiario ? (cotacao?.volume ?? undefined) : undefined)) : undefined,
      volumeAlta:
        ultimo >= 0
          ? (volumesRef.current.get(dadosVivos[ultimo].time)?.alta ?? (ehDiario ? dadosVivos[ultimo].close >= dadosVivos[ultimo].open : undefined))
          : undefined,
    };
    if (!fixadoRef.current) setLegenda(ultimaLegendaRef.current);
  }, [dadosVivos, periodo, desvios, camadas.media50, camadas.bandas, camadas.bandaUm, camadas.petroleo, linhaWti, ocultos, cotacao, ehDiario, periodoDeTempo, estiloBandas, estiloPetroleo, tipoPetroleo]);

  // Indicadores ligados: sobrepostos ao preço, ou em painel próprio abaixo dele (o Bollinger tem desenho próprio, acima)
  const valoresIndicadores = useIndicadoresGrafico({
    chartRef,
    dados: dadosVivos,
    ids: idsNoGrafico,
    corDoRsi: cores.rsi,
    coresSalvas: coresIndicadores,
    parametrosSalvos,
    estilosSalvos,
    periodo: periodoDeTempo,
    ocultos,
  });

  // Traço, espessura e tipo das bandas e do petróleo: aplicados às séries que já existem
  useEffect(() => {
    const s = seriesRef.current;
    const [dois, media, um] = estiloBandas.linhas;
    s.superior?.applyOptions(aparenciaDaLinha(dois) as never);
    s.inferior?.applyOptions(aparenciaDaLinha(dois) as never);
    s.media?.applyOptions(aparenciaDaLinha(media) as never);
    s.superior1?.applyOptions(aparenciaDaLinha(um) as never);
    s.inferior1?.applyOptions(aparenciaDaLinha(um) as never);
    s.petroleo?.applyOptions(aparenciaDaLinha(estiloPetroleo.linhas[0]) as never);
  }, [estiloBandas, estiloPetroleo, tipoPetroleo]);

  // Escala do petróleo acompanha o zoom e o deslocamento da escala da ação (proporcionalmente); volta ao automático junto com ela
  useEffect(() => {
    let quadro = 0;
    let estado: EstadoDaSincronia | null = null;
    const sincronizar = () => {
      const chart = chartRef.current;
      if (chart && seriesRef.current.petroleo) {
        const escalaAcao = chart.priceScale('right');
        const escalaPetroleo = chart.priceScale('petroleo');
        if (escalaAcao.options().autoScale) {
          if (!escalaPetroleo.options().autoScale) escalaPetroleo.applyOptions({ autoScale: true });
          estado = null;
        } else {
          const acao = escalaAcao.getVisibleRange();
          const petroleo = escalaPetroleo.getVisibleRange();
          if (acao && petroleo) {
            const faixaAcao = { de: acao.from, ate: acao.to };
            if (!estado) {
              estado = { acao: faixaAcao, petroleo: { de: petroleo.from, ate: petroleo.to } };
            } else if (faixaAcao.de !== estado.acao.de || faixaAcao.ate !== estado.acao.ate) {
              const nova = mapearEscalaDoPetroleo(estado, faixaAcao);
              escalaPetroleo.applyOptions({ autoScale: false });
              escalaPetroleo.setVisibleRange({ from: nova.de, to: nova.ate });
              estado = { acao: faixaAcao, petroleo: nova };
            }
          }
        }
      }
      quadro = requestAnimationFrame(sincronizar);
    };
    quadro = requestAnimationFrame(sincronizar);
    return () => cancelAnimationFrame(quadro);
  }, []);

  // Cores das linhas: aplicadas às séries que já existem; o RSI pega a cor quando é criado ou trocado
  useEffect(() => {
    const s = seriesRef.current;
    s.superior?.applyOptions({ color: cores.bandaDoisDesvios });
    s.inferior?.applyOptions({ color: cores.bandaDoisDesvios });
    s.superior1?.applyOptions({ color: cores.bandaUmDesvio });
    s.inferior1?.applyOptions({ color: cores.bandaUmDesvio });
    s.media?.applyOptions({ color: cores.media });
    s.media50?.applyOptions({ color: cores.media50 });
  }, [cores, camadas.rsi]);

  // Linha de vencimento: um ponto no dia do vencimento, com marcador (o eixo do tempo estende até ele)
  useEffect(() => {
    rotuloVencimentoRef.current = vencimentoNoGrafico !== null ? { time: vencimentoNoGrafico, ticker: valores.codigo } : null;
    const s = seriesRef.current;
    if (!s.vencimento) return;
    const ultimo = dados[dados.length - 1];
    if (!vencimentoNoGrafico || !ultimo) {
      s.vencimento.setData([]);
      marcadorVencimentoRef.current?.setMarkers([]);
      return;
    }
    s.vencimento.setData([{ time: vencimentoNoGrafico as UTCTimestamp, value: ultimo.close }]);
    if (!marcadorVencimentoRef.current) marcadorVencimentoRef.current = createSeriesMarkers(s.vencimento, []);
    marcadorVencimentoRef.current.setMarkers([
      {
        time: vencimentoNoGrafico as UTCTimestamp,
        position: 'belowBar',
        shape: 'arrowUp',
        color: COR_VENCIMENTO,
        text: rotuloDoVencimento(valores.codigo),
      },
    ]);
  }, [dados, vencimentoNoGrafico, valores.codigo]);

  // Janela visível conforme o botão de período; termina no vencimento quando ele está perto dos dados
  const aplicarJanela = useCallback(
    (valor: string, lista: Candle[]) => {
      const chart = chartRef.current;
      if (!chart || lista.length === 0) return;
      // A janela só vai até o vencimento quando ele está perto dos dados; longe, as velas ficariam comprimidas
      const ultimo = lista[lista.length - 1].time;
      const vencimentoProximo = vencimentoNoGrafico !== null && vencimentoNoGrafico - ultimo <= DIAS_ATE_VENCIMENTO_NA_JANELA * 86400;
      const fim = vencimentoProximo ? vencimentoNoGrafico : ultimo;
      const intervalo = windowInterval(valor, fim, inicioDoUltimoDia(lista));
      // Folga depois do vencimento, para o marcador (com o código da opção) não ficar cortado na borda
      const folgaProxima = vencimentoProximo && vencimentoNoGrafico >= ultimo ? 15 * 86400 : 0;
      if (vencimentoNoGrafico !== null && vencimentoNoGrafico >= ultimo && !vencimentoProximo) {
        // Vencimento depois dos dados, mas longe: a escala do tempo é por barra, então a folga é contada em barras
        const de = intervalo ? intervalo.de : lista[0].time;
        const primeira = Math.max(
          lista.findIndex((candle) => candle.time >= de),
          0,
        );
        // Quantas barras somam a folga em pixels, pela largura real do gráfico (a barra muda de tamanho no celular)
        const escala = chart.timeScale();
        escala.setVisibleLogicalRange({ from: primeira, to: lista.length + 1 });
        const faixa = escala.getVisibleLogicalRange();
        const largura = escala.width();
        const visiveis = faixa ? faixa.to - faixa.from : 0;
        const extras =
          largura > MARGEM_APOS_VENCIMENTO_PX && visiveis > 0
            ? Math.ceil((MARGEM_APOS_VENCIMENTO_PX * visiveis) / (largura - MARGEM_APOS_VENCIMENTO_PX))
            : 0;
        escala.setVisibleLogicalRange({ from: primeira, to: lista.length + 1 + extras });
        return;
      }
      if (!intervalo) {
        if (vencimentoProximo && vencimentoNoGrafico !== null) {
          chart.timeScale().setVisibleRange({ from: lista[0].time as UTCTimestamp, to: (vencimentoNoGrafico + folgaProxima) as UTCTimestamp });
        } else {
          chart.timeScale().fitContent();
        }
        return;
      }
      chart.timeScale().setVisibleRange({ from: intervalo.de as UTCTimestamp, to: (intervalo.ate + folgaProxima) as UTCTimestamp });
    },
    [vencimentoNoGrafico],
  );

  // Dados globais novos: atualiza candles, volume e a janela visível
  useEffect(() => {
    const serie = seriesRef.current;
    fixadoRef.current = false;
    // Sem dados (intervalo ainda carregando), limpa o gráfico em vez de mostrar o intervalo anterior
    serie.candles?.setData(dados as never);
    const barrasDeVolume = precos ? toVolumeBars(precos, comAlpha(cores.volumeAlta, 0.5), comAlpha(cores.volumeBaixa, 0.5), corPelaBarra) : [];
    serie.volume?.setData(barrasDeVolume as never);
    const corAltaDoVolume = comAlpha(cores.volumeAlta, 0.5);
    volumesRef.current = new Map(
      barrasDeVolume.map((barra) => [barra.time as number, { valor: barra.value, alta: barra.color === corAltaDoVolume }]),
    );
    if (dados.length > 0) aplicarJanela(janelaAtualRef.current, dados);
    // Dados novos: a barra de hoje deve levar a janela até ela de novo
    barraComJanelaRef.current = null;
  }, [precos, dados, aplicarJanela, cores.volumeAlta, cores.volumeBaixa, corPelaBarra]);

  // Volume ligado e não escondido pela legenda
  const volumeVisivel = camadas.volume && !ocultos.includes('volume');
  useEffect(() => {
    seriesRef.current.volume?.applyOptions({ visible: volumeVisivel });
  }, [volumeVisivel]);

  // Eixo de tempo com hora nos candles intradiários
  useEffect(() => {
    intradiarioRef.current = ehIntradiario;
    chartRef.current?.applyOptions({ timeScale: { timeVisible: ehIntradiario } });
  }, [ehIntradiario]);

  // Preço da cotação na série principal: regrava os dados com a barra do pregão atualizada
  useEffect(() => {
    const serie = seriesRef.current;
    if (!serie.candles || dadosVivos === dados) return;
    const ehBarra = tipo === 'candles' || tipo === 'barras';
    serie.candles.setData((ehBarra ? dadosVivos : dadosVivos.map((c) => ({ time: c.time, value: c.close }))) as never);
    // Barra de hoje ainda fora da janela do histórico: a janela segue até ela uma vez por dia, mantendo o zoom
    const ultimaBarra = dadosVivos[dadosVivos.length - 1];
    if (ultimaBarra && ultimaBarra.time !== barraComJanelaRef.current) {
      barraComJanelaRef.current = ultimaBarra.time;
      chartRef.current?.timeScale().scrollToRealTime();
    }
  }, [dadosVivos, dados, tipo]);

  // Baixa a imagem do gráfico com a marca d'água e os níveis visíveis
  const baixarImagem = () => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.takeScreenshot().toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${simbolo || 'grafico'}.png`;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  // Trocar só a janela aplica já; trocar o tamanho dos candles espera os dados novos, que aplicam a janela ao chegar
  const escolherPeriodo = (valor: string) => {
    const novo = periodoDe(valor);
    setPeriodoDeTempo(valor);
    janelaAtualRef.current = novo.janela;
    if (novo.intervalo === intervalo) aplicarJanela(novo.janela, dados);
  };

  // Botões do gráfico (informação, baixar imagem e tela cheia): ficam na barra, alinhados com o + e o menu de ações
  const botoesDoGrafico = (
    <Flex gap={2} align="center" flexShrink={0}>
      <Explanation
        barra
        dentroDaTelaCheia={telaCheia}
        titulo="Gráfico"
        fontes={[
          { label: 'MetaTrader 5 (fórmula)', url: 'https://www.metatrader5.com/pt/terminal/help/indicators/trend_indicators/bb' },
          { label: 'InfoMoney (Bandas de Bollinger)', url: 'https://www.infomoney.com.br/?p=400898' },
          { label: 'brapi (histórico)', url: 'https://brapi.dev/docs/acoes/historico' },
          { label: 'EIA (preço spot do WTI)', url: 'https://www.eia.gov/opendata/' },
          { label: 'Lightweight Charts (TradingView)', url: 'https://tradingview.github.io/lightweight-charts/docs' },
        ]}
      >
        <ExplanationItem icone={<LuChartLine />}>
          <Text>
            As bandas de Bollinger mostram o preço em relação a uma média e à volatilidade recente. A linha central é uma média móvel simples,
            normalmente de 20 períodos, e as bandas superior e inferior ficam a um número de desvios padrão acima e abaixo dela, normalmente 2.
          </Text>
        </ExplanationItem>
        <ExplanationItem icone={<LuMousePointerClick />}>
          <Text>
            Tocar uma banda indica que o preço está distante da média recente. Isso não é, sozinho, sinal de compra ou de venda. Cada período já
            define o tamanho dos candles: os de 5, 15 e 30 min vêm de uma consulta à parte; os diários, semanais e mensais, do histórico da brapi.
          </Text>
        </ExplanationItem>

        <Stack gap={2}>
          <Flex align="center" gap={2}>
            <Flex as="span" color="pastelGreen.fg" fontSize="lg">
              <LuLayers />
            </Flex>
            <Text fontWeight="semibold">1. O papel de cada linha na venda de PUT</Text>
          </Flex>
          <List.Root gap={1} ps={5}>
            <List.Item>
              <b>Banda inferior</b> (média menos 2 desvios): marca uma região estatisticamente esticada para baixo. Na venda de PUT, é a referência
              natural para avaliar uma zona mais defensiva de strike, desde que o ativo não esteja em queda livre.
            </List.Item>
            <List.Item>
              <b>Média central</b> (20 períodos): mostra a tendência de curto e médio prazo. Se o preço está abaixo da média e caindo, o risco de
              exercício aumenta.
            </List.Item>
            <List.Item>
              <b>Banda superior</b> (média mais 2 desvios): mostra se o ativo está esticado na alta. Nessa região, o prêmio da PUT costuma ser menor,
              porque a distância até o strike aumenta.
            </List.Item>
          </List.Root>
        </Stack>

        <Stack gap={2}>
          <Flex align="center" gap={2}>
            <Flex as="span" color="pastelGreen.fg" fontSize="lg">
              <LuLayers />
            </Flex>
            <Text fontWeight="semibold">2. Outros recursos do gráfico</Text>
          </Flex>
          <List.Root gap={1} ps={5}>
            <List.Item>
              <b>Faixa até o vencimento</b> (duas linhas tracejadas): onde o preço pode ficar até o vencimento, com volatilidade e dias úteis do
              simulador. É uma estimativa pelo modelo, não uma previsão. Se o strike está fora da faixa, o exercício é menos provável nesse modelo.
            </List.Item>
            <List.Item>
              <b>Média de 50 dias</b>: mostra a tendência de prazo mais longo. Preço abaixo dela indica tendência de baixa de prazo maior.
            </List.Item>
            <List.Item>
              <b>RSI (14)</b>, no painel de baixo: mede a força da alta ou da queda recente, de 0 a 100. Acima de 70 é <b>sobrecomprada</b>: o preço
              subiu muito e rápido. Abaixo de 30 é <b>sobrevendida</b>: o preço caiu muito e rápido. Esses níveis não são sinal de compra ou venda.
            </List.Item>
            <List.Item>
              <b>Linha de vencimento</b>: o dia do vencimento escolhido no simulador, com um marcador que mostra o código da opção importada (ou
              "Vencimento", sem opção). Quando ele é depois do último candle, a janela de tempo passa a terminar nele.
            </List.Item>
          </List.Root>
        </Stack>

        <Stack gap={2}>
          <Flex align="center" gap={2}>
            <Flex as="span" color="pastelGreen.fg" fontSize="lg">
              <LuListChecks />
            </Flex>
            <Text fontWeight="semibold">3. Passo a passo de análise</Text>
          </Flex>
          <List.Root as="ol" gap={1} ps={5}>
            <List.Item>
              <b>Escolha o gráfico alinhado ao vencimento.</b> Para operações de 2 a 6 semanas, o gráfico diário costuma ser o mais equilibrado, sem o
              ruído dos gráficos intradiários.
            </List.Item>
            <List.Item>
              <b>Observe a inclinação da média e o contexto da tendência.</b> Lateral ou alta leve favorece vender PUT perto ou abaixo da banda
              inferior. Queda acentuada com as bandas abrindo para baixo pede cuidado: o preço pode andar na banda inferior e romper o strike.
            </List.Item>
            <List.Item>
              <b>Use a banda inferior como balizador de strike, não como garantia.</b> Quando a ação já está perto da banda inferior, muitos
              investidores buscam strikes na banda ou ligeiramente abaixo, avaliando se o prêmio compensa o risco de exercício.
            </List.Item>
            <List.Item>
              <b>Leia a largura das bandas.</b> Bandas largas ou se expandindo indicam maior volatilidade: os prêmios costumam pagar mais, mas o preço
              oscila mais e pode alcançar o strike mais rápido. Bandas estreitas (o chamado squeeze) indicam baixa volatilidade: os prêmios tendem a
              ser menores, e um movimento brusco pode vir quando a volatilidade voltar.
            </List.Item>
            <List.Item>
              <b>Confirme com fundamento e liquidez.</b> A análise técnica não substitui a pergunta principal: você aceitaria ser sócio daquela
              empresa no preço do strike? A opção também precisa ter liquidez para entrar e sair antes do vencimento.
            </List.Item>
          </List.Root>
        </Stack>

        <Stack gap={2}>
          <Flex align="center" gap={2}>
            <Flex as="span" color="pastelGreen.fg" fontSize="lg">
              <LuTriangleAlert />
            </Flex>
            <Text fontWeight="semibold">4. Armadilhas comuns</Text>
          </Flex>
          <List.Root gap={1} ps={5}>
            <List.Item>
              <b>Achar que tocar a banda inferior garante fundo.</b> Em tendências de baixa fortes, o ativo pode encostar ou passar da banda inferior
              várias vezes antes de repicar.
            </List.Item>
            <List.Item>
              <b>Vender PUT colada no preço atual em dia de pânico.</b> A queda eleva o prêmio, mas aumenta muito a chance de exercício em um ativo
              que pode continuar caindo.
            </List.Item>
            <List.Item>
              <b>Ignorar eventos próximos.</b> Balanços, dividendos, ex-dividendos e notícias específicas podem gerar gaps que atravessam as bandas de
              uma vez.
            </List.Item>
          </List.Root>
        </Stack>

        <ExplanationItem icone={<LuInfo />}>
          <Text fontSize="xs" color="fg.muted" mt={3}>
            Conteúdo educacional. Não é recomendação de investimento. Para comparar setups, combine a posição do preço em relação à banda inferior com
            o delta da opção e com a disposição real de comprar a ação no strike.
          </Text>
        </ExplanationItem>
      </Explanation>
      <InfoTooltip texto="Baixar imagem" sublinhado={false}>
        <BotaoBarra ariaLabel="Baixar imagem" tamanho="barra" onClick={baixarImagem}>
          <LuCamera />
        </BotaoBarra>
      </InfoTooltip>
      <InfoTooltip texto={telaCheia ? 'Sair da tela cheia' : 'Tela cheia'} sublinhado={false}>
        <BotaoBarra
          ariaLabel={telaCheia ? 'Sair da tela cheia' : 'Tela cheia'}
          tamanho="barra"
          {...(sugerirTelaCheia ? { bg: 'pastelGreen.solid', color: 'pastelGreen.contrast' } : {})}
          onClick={alternarTelaCheia}
        >
          {telaCheia ? <LuMinimize /> : <LuMaximize />}
        </BotaoBarra>
      </InfoTooltip>
    </Flex>
  );

  // Barra de abas e botões do gráfico: fica no topo, dentro da moldura (inclusive na tela cheia)
  const barraDeTickers = (
    <ListaDeTickers
      acoes={
        <>
          <ChartMenu
            dentroDaTelaCheia={telaCheia}
            ancora={molduraRef}
            grupos={[
              {
                label: 'Tipo de gráfico',
                valor: tipo,
                opcoes: TIPOS_GRAFICO.map((t) => ({ valor: t.valor, label: t.label })),
                onChange: (v) => setTipo(v as TipoGrafico),
              },
              {
                label: 'Escala de preço',
                valor: escala,
                opcoes: ESCALAS.map((e) => ({ valor: e.valor, label: e.label })),
                onChange: (v) => setEscala(v as EscalaPreco),
              },
            ]}
            acoes={[{ valor: 'indicadores', label: 'Indicadores…', onSelecionar: () => setSeletorAberto(true) }]}
          />
          <SeletorIndicadores
            aberto={seletorAberto}
            onAbertoChange={setSeletorAberto}
            dentroDaTelaCheia={telaCheia}
            ligados={idsLigados}
            onMudar={alterarIndicador}
            coresDosIndicadores={coresDoSeletor}
            corDoPreco={{
              nome: 'Preço da ação',
              cor: cores.precoAtual,
              padrao: CORES_DAS_LINHAS_PADRAO.precoAtual,
              onMudar: (c) => alterarCor('precoAtual', c),
            }}
            coresDoSimulador={coresDasOpcoes}
            camadas={[
              {
                valor: 'bandaUm',
                label: 'Banda de 1 desvio',
                marcado: camadas.bandaUm,
                onMudar: (m) => alterarCamada('bandaUm', m),
                cores: coresBandaUm,
              },
              { valor: 'faixa', label: 'Faixa até vencimento', marcado: camadas.faixa, onMudar: (m) => alterarCamada('faixa', m) },
              { valor: 'faixa52', label: 'Mínima e máxima de 52 semanas', marcado: camadas.faixa52, onMudar: (m) => alterarCamada('faixa52', m) },
              {
                valor: 'media50',
                label: 'Média de 50 períodos',
                marcado: camadas.media50,
                onMudar: (m) => alterarCamada('media50', m),
                cores: [
                  {
                    nome: 'Média de 50 períodos',
                    cor: cores.media50,
                    padrao: CORES_DAS_LINHAS_PADRAO.media50,
                    onMudar: (c) => alterarCor('media50', c),
                  },
                ],
              },
              {
                valor: 'vencimento',
                label: 'Data de vencimento da opção',
                marcado: camadas.vencimento,
                onMudar: (m) => alterarCamada('vencimento', m),
              },
              {
                valor: 'petroleo',
                label: 'Petróleo WTI (EIA)',
                marcado: camadas.petroleo,
                onMudar: (m) => alterarCamada('petroleo', m),
                cores: coresDoPetroleo,
              },
            ]}
          />
          {botoesDoGrafico}
        </>
      }
    />
  );

  // Grava o que foi confirmado no editor do volume
  const salvarVolume = (novos: ValoresDoVolume) => {
    alterarParametro('mediaVolume', 'periodo', novos.comprimento);
    setVolumeSalvo({ corPelaBarra: novos.corPelaBarra });
    setCoresSalvas({ ...coresSalvas, volumeAlta: novos.corAlta, volumeBaixa: novos.corBaixa });
    setCamadas({ ...camadas, volume: novos.mostrarVolume, mediaVolume: novos.mostrarMedia });
  };

  // Linhas da legenda: um por indicador ligado e uma por banda ligada
  const quantidadeDeLinhas = idsNoGrafico.length + (camadas.bandas ? 1 : 0) + (camadas.bandaUm ? 1 : 0) + (camadas.volume ? 1 : 0) + (camadas.petroleo ? 1 : 0);

  return (
    <Stack gap={0} rounded="lg" overflow="hidden" bg="bg.panel">
      {!telaCheia && barraDeTickers}
      <Box
        ref={molduraRef}
        borderWidth="0"
        rounded="none"
        overflow="hidden"
        bg="bg.panel"
        display={telaCheia ? 'flex' : 'block'}
        flexDirection="column"
        h={telaCheia ? '100dvh' : undefined}
      >
        {telaCheia && barraDeTickers}
        <Box
          position="relative"
          display={telaCheia ? 'flex' : 'block'}
          flexDirection="column"
          flex={telaCheia ? '1 1 0' : undefined}
          minH={telaCheia ? 0 : undefined}
          overflow={telaCheia ? 'hidden' : 'visible'}
        >
          {carregando && dados.length === 0 && <CarregandoBloco sobreposto rotulo="Carregando gráfico" />}
          <Stack position="absolute" top={2} left={3} zIndex={10} gap={0.5} maxW={{ base: '75%', md: '75%' }} pointerEvents="none">
            {cotacao && (
              <QuoteHeader
                cotacao={cotacao}
                compacto
                complemento={
                  legenda.vela && (
                    <Box fontSize="xs" display={{ base: 'none', md: 'block' }}>
                      <Text as="span" color="fg.muted">
                        Abr{' '}
                      </Text>
                      {fmt(legenda.vela.open)}{' '}
                      <Text as="span" color="fg.muted">
                        Máx.{' '}
                      </Text>
                      {fmt(legenda.vela.high)}{' '}
                      <Text as="span" color="fg.muted">
                        Mín.{' '}
                      </Text>
                      {fmt(legenda.vela.low)}{' '}
                      <Text as="span" color="fg.muted">
                        Fch{' '}
                      </Text>
                      {fmt(legenda.vela.close)}
                      {legenda.vela.variacao !== undefined && legenda.vela.variacaoPercentual !== undefined && (
                        <Text as="span" ml={2} display={{ base: 'none', md: 'inline' }} color={corDoValor(legenda.vela.variacao)}>
                          {(legenda.vela.variacao > 0 ? '+' : '') + formatNumber(legenda.vela.variacao, 2)} (
                          {(legenda.vela.variacaoPercentual > 0 ? '+' : '') + formatPercent(legenda.vela.variacaoPercentual)})
                        </Text>
                      )}
                    </Box>
                  )
                }
              />
            )}
            {camadas.volume && !legendaRecolhida && (
              <Flex direction="column" gap={0.5} alignSelf={{ base: 'stretch', md: 'flex-start' }}>
                <LinhaDeIndicadorNoGrafico
                  titulo="Vol"
                  valores={
                    ocultos.includes('volume') || legenda.volume === undefined
                      ? []
                      : [{ texto: formatVolumeDoGrafico(legenda.volume), cor: legenda.volumeAlta ? cores.volumeAlta : cores.volumeBaixa }]
                  }
                  oculto={ocultos.includes('volume')}
                  onAlternarOculto={() => alternarOculto('volume')}
                  onRemover={() => alterarCamada('volume', false)}
                  configuracao={botaoEditorVolume}
                />
              </Flex>
            )}
            {!legendaRecolhida && idsNoGrafico.length > 0 && (
              <LegendaDeIndicadores
                ids={idsNoGrafico}
                valores={valoresIndicadores}
                coresDosIndicadores={coresDoSeletor}
                parametrosSalvos={parametrosSalvos}
                estilosSalvos={estilosSalvos}
                ocultos={ocultos}
                onSalvarParametros={salvarParametrosDoIndicador}
                onSalvarCoresDoIndicador={salvarCoresDoIndicador}
                onSalvarEstilo={salvarEstiloDoIndicador}
                onAlternarOculto={alternarOculto}
                onRemover={(id) => {
                  alterarIndicador(id, false);
                  if (ocultos.includes(id)) alternarOculto(id);
                }}
                dentroDaTelaCheia={telaCheia}
              />
            )}
            {!legendaRecolhida && (camadas.bandas || camadas.bandaUm || camadas.petroleo) && (
              <Flex direction="column" gap={0.5} alignSelf={{ base: 'stretch', md: 'flex-start' }}>
                {camadas.bandas && (
                  <LinhaDeIndicadorNoGrafico
                    titulo={`BB ${periodo || PADRAO_DA_BANDA.periodo} SMA close ${desvios || PADRAO_DA_BANDA.desvios}`}
                    valores={
                      ocultos.includes('bollinger') ? [] : valoresDaBanda(legenda.sup, legenda.med, legenda.inf, cores.bandaDoisDesvios, cores.media)
                    }
                    oculto={ocultos.includes('bollinger')}
                    onAlternarOculto={() => alternarOculto('bollinger')}
                    onRemover={() => alterarCamada('bandas', false)}
                    configuracao={botaoParametros}
                    extra={
                      fixado ? (
                        <Text as="span" color="fg.muted">
                          · fixado
                        </Text>
                      ) : undefined
                    }
                  />
                )}
                {camadas.bandaUm && (
                  <LinhaDeIndicadorNoGrafico
                    titulo={`BB ${periodo || PADRAO_DA_BANDA.periodo} SMA close 1`}
                    valores={
                      ocultos.includes('bandaUm') ? [] : valoresDaBanda(legenda.sup1, legenda.med, legenda.inf1, cores.bandaUmDesvio, cores.media)
                    }
                    oculto={ocultos.includes('bandaUm')}
                    onAlternarOculto={() => alternarOculto('bandaUm')}
                    onRemover={() => alterarCamada('bandaUm', false)}
                  />
                )}
                {camadas.petroleo && (
                  <LinhaDeIndicadorNoGrafico
                    titulo="Petróleo WTI (EIA)"
                    valores={[{ texto: textoWti, cor: valorWti ? cores.petroleo : undefined }]}
                    oculto={ocultos.includes('petroleo')}
                    onAlternarOculto={() => alternarOculto('petroleo')}
                    onRemover={() => alterarCamada('petroleo', false)}
                    configuracao={botaoPetroleo}
                  />
                )}
              </Flex>
            )}

            {quantidadeDeLinhas > 0 && (
              <Box pointerEvents="auto" alignSelf="flex-start">
                <BotaoRecolherLegenda
                  recolhida={legendaRecolhida}
                  quantidade={quantidadeDeLinhas}
                  onAlternar={() => setLegendaRecolhida((recolhidaAtual) => !recolhidaAtual)}
                />
              </Box>
            )}
          </Stack>
          <EditorDeParametros
            aberto={painelParametrosAberto}
            onAbertoChange={setPainelParametrosAberto}
            dentroDaTelaCheia={telaCheia}
            titulo="Bandas de Bollinger"
            campos={[
              { chave: 'periodo', rotulo: 'Período', valor: Number(periodo) || PADRAO_DA_BANDA.periodo, padrao: PADRAO_DA_BANDA.periodo },
              { chave: 'desvios', rotulo: 'Desvios', valor: Number(desvios) || PADRAO_DA_BANDA.desvios, padrao: PADRAO_DA_BANDA.desvios },
            ]}
            onSalvar={(valores) => {
              setPeriodo(String(valores.periodo));
              setDesvios(String(valores.desvios));
            }}
            cores={coresDasBandas}
            onSalvarCores={salvarCoresDasBandas}
            estilo={montarEstiloDoEditor('bollinger', estilosSalvos, PADROES_DAS_BANDAS, TODOS_OS_TIPOS, (estilo) => salvarEstiloDoIndicador('bollinger', estilo))}
          />
          <EditorDeParametros
            aberto={painelPetroleoAberto}
            onAbertoChange={setPainelPetroleoAberto}
            dentroDaTelaCheia={telaCheia}
            titulo="Petróleo WTI (EIA)"
            campos={[]}
            onSalvar={() => undefined}
            cores={coresDoPetroleo}
            onSalvarCores={(novas) => alterarCor('petroleo', novas[0])}
            estilo={montarEstiloDoEditor('petroleo', estilosSalvos, [configPadrao('linha')], TODOS_OS_TIPOS, (estilo) => salvarEstiloDoIndicador('petroleo', estilo))}
          />
          <EditorDeVolume
            aberto={editorVolumeAberto}
            onAbertoChange={setEditorVolumeAberto}
            dentroDaTelaCheia={telaCheia}
            valores={{
              comprimento: parametrosDoIndicador('mediaVolume', parametrosSalvos).periodo ?? VALORES_PADRAO_DO_VOLUME.comprimento,
              corPelaBarra,
              corAlta: cores.volumeAlta,
              corBaixa: cores.volumeBaixa,
              mostrarVolume: camadas.volume,
              mostrarMedia: camadas.mediaVolume,
            }}
            onSalvar={salvarVolume}
          />
          <Box
            ref={divRef}
            w="100%"
            h={telaCheia ? undefined : 'auto'}
            aspectRatio={telaCheia ? undefined : { base: '1/1', md: '5/2' }}
            flex={telaCheia ? '1 1 0' : undefined}
            minH={telaCheia ? 0 : undefined}
            overflow="hidden"
          />
          <Flex
            p={2}
            borderTopWidth="1px"
            direction={{ base: 'column', md: 'row' }}
            align={{ base: 'stretch', md: 'center' }}
            justify="space-between"
            gap={2}
            bg="bg.panel"
            flexShrink={0}
          >
            {erroDoIntervalo && (
              <Text fontSize="sm" color="fg.error" py={1}>
                Período indisponível para {simbolo} com o acesso atual da brapi. Escolha outro período.
              </Text>
            )}
            <Flex wrap="wrap" align="center" justify="space-between" gap={2} w="100%">
              <SeletorDeTempo
                nomeDoGrupo="Período do gráfico"
                opcoes={PERIODOS}
                valor={periodoDeTempo}
                aoEscolher={escolherPeriodo}
                distribuirNoCelular
              />

              <Flex
                color="fg.muted"
                fontSize="sm"
                whiteSpace="nowrap"
                display={{ base: 'none', md: 'flex' }}
                flex={{ base: '1', md: 'none' }}
                justify={{ base: 'flex-end', md: 'flex-start' }}
              >
                {formatarHora(agora)} {rotuloFuso(agora)}
              </Flex>
            </Flex>
          </Flex>
        </Box>
      </Box>
    </Stack>
  );
};

export { BollingerChart };
