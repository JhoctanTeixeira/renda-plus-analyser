import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AreaSeries,
  BarSeries,
  BaselineSeries,
  CandlestickSeries,
  createChart,
  createSeriesMarkers,
  createTextWatermark,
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
  type ITextWatermarkPluginApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { Box, Button, Flex, List, Stack, Text } from '@chakra-ui/react';
import { toCandles, toVolumeBars } from '../../../lib/brapi';
import { useMercado } from '../../../lib/useMercado';
import { BandaPreenchida } from '../../../lib/bandaPreenchida';
import { calculateBollinger, type Candle } from '../../../lib/bollinger';
import { COR_ALTA, COR_BAIXA, COR_BANDA, COR_FUNDO, COR_GRAFICO, COR_MEDIA, COR_SERIES, COR_VOLUME_ALTA, COR_VOLUME_BAIXA } from '../../../lib/constants';
import { LuCamera, LuChartArea, LuChartCandlestick, LuChartLine, LuChartNoAxesCombined, LuInfo, LuLayers, LuListChecks, LuMaximize, LuMinimize, LuMousePointerClick, LuScale, LuSlidersHorizontal, LuTriangleAlert } from 'react-icons/lu';
import { corDoValor, formatNumber, formatPercent, parseBR } from '../../../lib/numbers';
import { windowInterval, CHART_WINDOWS } from '../../../lib/chartWindow';
import { formatarHora, rotuloFuso } from '../../../lib/relogio';
import { useModo } from '../../../lib/useModo';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { QuoteHeader } from '../../molecules/QuoteHeader/QuoteHeader';
import { ChartMenu } from '../../molecules/ChartMenu/ChartMenu';
import { ParametrosPopover } from '../../molecules/ParametrosPopover/ParametrosPopover';
import { usePersistido } from '../../../lib/usePersistido';
import { INITIAL_OPERATIONS, OPERATIONS_STORAGE_KEY, type Operacao } from '../../../lib/operations';
import { ContextoValoresSimulacao } from '../../../lib/valoresSimulacao';
import { dataDoGrafico, marcadoresDeOperacoes, niveisDaOpcao, type Nivel } from '../../../lib/graficoRecursos';

// Candle sob o cursor (ou o último), com a variação em relação ao fechamento anterior
type VelaLegenda = { open: number; high: number; low: number; close: number; variacao?: number; variacaoPercentual?: number };
type Legenda = { sup?: number; med?: number; inf?: number; vela?: VelaLegenda };
type TipoGrafico = 'candles' | 'barras' | 'linha' | 'area' | 'baseline';
type EscalaPreco = 'normal' | 'log' | 'percentual' | 'indexado';
type SeriePreco = ISeriesApi<'Candlestick' | 'Bar' | 'Line' | 'Area' | 'Baseline'>;

const TIPOS_GRAFICO: { valor: TipoGrafico; rotulo: string; icone: ReactNode }[] = [
  { valor: 'candles', rotulo: 'Candles', icone: <LuChartCandlestick /> },
  { valor: 'barras', rotulo: 'Barras', icone: <LuChartNoAxesCombined /> },
  { valor: 'linha', rotulo: 'Linha', icone: <LuChartLine /> },
  { valor: 'area', rotulo: 'Área', icone: <LuChartArea /> },
  { valor: 'baseline', rotulo: 'Strike', icone: <LuScale /> },
];

const ESCALAS: { valor: EscalaPreco; rotulo: string }[] = [
  { valor: 'normal', rotulo: 'Linear' },
  { valor: 'log', rotulo: 'Log' },
  { valor: 'percentual', rotulo: '%' },
  { valor: 'indexado', rotulo: 'Base 100' },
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
    const s = chart.addSeries(BarSeries, { upColor: COR_ALTA, downColor: COR_BAIXA, ...extra });
    s.setData(velas as never);
    return s as unknown as SeriePreco;
  }
  if (tipo === 'linha') {
    const s = chart.addSeries(LineSeries, { color: COR_SERIES[2], lineWidth: 2, priceLineVisible: false, ...extra });
    s.setData(porFechamento as never);
    return s as unknown as SeriePreco;
  }
  if (tipo === 'area') {
    const s = chart.addSeries(AreaSeries, { lineColor: COR_SERIES[2], topColor: 'rgba(0, 158, 115, 0.35)', bottomColor: 'rgba(0, 158, 115, 0.02)', lineWidth: 2, priceLineVisible: false, ...extra });
    s.setData(porFechamento as never);
    return s as unknown as SeriePreco;
  }
  if (tipo === 'baseline') {
    const s = chart.addSeries(BaselineSeries, {
      baseValue: { type: 'price', price: base },
      topLineColor: COR_ALTA, topFillColor1: 'rgba(0, 114, 178, 0.25)', topFillColor2: 'rgba(0, 114, 178, 0.02)',
      bottomLineColor: COR_BAIXA, bottomFillColor1: 'rgba(213, 94, 0, 0.02)', bottomFillColor2: 'rgba(213, 94, 0, 0.25)',
      lineWidth: 2, priceLineVisible: false, ...extra,
    });
    s.setData(porFechamento as never);
    return s as unknown as SeriePreco;
  }
  const s = chart.addSeries(CandlestickSeries, {
    upColor: COR_ALTA, downColor: COR_BAIXA,
    borderUpColor: COR_ALTA, borderDownColor: COR_BAIXA,
    wickUpColor: COR_ALTA, wickDownColor: COR_BAIXA,
    ...extra,
  });
  s.setData(velas as never);
  return s as unknown as SeriePreco;
};

const fmt = (v?: number) => (v === undefined ? '-' : formatNumber(v, 2));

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

const BollingerChart = () => {
  const divRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<{
    candles?: SeriePreco;
    superior?: ISeriesApi<'Line'>;
    media?: ISeriesApi<'Line'>;
    inferior?: ISeriesApi<'Line'>;
    volume?: ISeriesApi<'Histogram'>;
    banda?: BandaPreenchida;
  }>({});

  const { modo } = useModo();
  const { simbolo, historico, cotacao } = useMercado();
  const precos = historico.dados;
  const dados = useMemo(() => (precos ? (toCandles(precos) as Candle[]) : []), [precos]);
  const [periodo, setPeriodo] = useState('');
  const [desvios, setDesvios] = useState('');
  const [tipo, setTipo] = useState<TipoGrafico>('candles');
  const [escala, setEscala] = useState<EscalaPreco>('normal');
  const [fixado, setFixado] = useState(false);
  const fixadoRef = useRef(false);
  const linhasRef = useRef<IPriceLine[]>([]);
  const marcadoresRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const marcaRef = useRef<ITextWatermarkPluginApi<Time> | null>(null);
  const niveisRef = useRef<Nivel[]>([]);
  const [operacoes] = usePersistido<Operacao[]>(OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS);
  const { valores } = useContext(ContextoValoresSimulacao);
  // Strike e prêmio do simulador valem para o gráfico só quando o ativo do simulador é o que está no gráfico
  const niveis = useMemo(() => {
    if (!simbolo || valores.ativo.trim().toUpperCase() !== simbolo) return [];
    return niveisDaOpcao(parseBR(valores.strike), parseBR(valores.premio));
  }, [simbolo, valores]);
  const [janela, setJanela] = useState('6M');
  const [legenda, setLegenda] = useState<Legenda>({});
  const [agora, setAgora] = useState(() => new Date());
  const molduraRef = useRef<HTMLDivElement>(null);
  const [telaCheia, setTelaCheia] = useState(false);
  const [painelParametrosAberto, setPainelParametrosAberto] = useState(false);

  // Tela cheia do navegador aplicada à moldura do gráfico; acompanha também a tecla Esc
  useEffect(() => {
    const aoMudar = () => setTelaCheia(document.fullscreenElement === molduraRef.current);
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const alternarTelaCheia = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void molduraRef.current?.requestFullscreen();
  };

  // Relógio do rodapé, atualizado a cada segundo
  useEffect(() => {
    const t = window.setInterval(() => setAgora(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const dadosRef = useRef<Candle[]>([]);

  // Cria o gráfico uma vez e o destrói ao sair da página
  useEffect(() => {
    if (!divRef.current) return;
    const chart = createChart(divRef.current, {
      autoSize: true,
      layout: { background: { color: 'transparent' } },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: { style: LineStyle.Dashed },
        horzLine: { style: LineStyle.Dashed },
      },
      localization: { locale: 'pt-BR', priceFormatter: (p: number) => formatNumber(p, 2), dateFormat: 'dd/MM/yyyy' },
      timeScale: { rightOffset: 6, tickMarkFormatter: (time: Time) => dataDoGrafico(time) },
    });
    // Candles ocupam a parte de cima; o volume fica numa faixa embaixo
    chart.priceScale('right').applyOptions({ scaleMargins: { top: 0.06, bottom: 0.26 } });
    const linha = { lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: true };
    seriesRef.current = {
      superior: chart.addSeries(LineSeries, { ...linha, color: COR_BAIXA }),
      media: chart.addSeries(LineSeries, { ...linha, color: COR_MEDIA }),
      inferior: chart.addSeries(LineSeries, { ...linha, color: COR_ALTA }),
      volume: chart.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'volume', lastValueVisible: false, priceLineVisible: false }),
      banda: new BandaPreenchida(COR_BANDA),
    };
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
    marcaRef.current = createTextWatermark(chart.panes()[0], { horzAlign: 'center', vertAlign: 'center', lines: [] });
    seriesRef.current.superior?.attachPrimitive(seriesRef.current.banda as BandaPreenchida);

    // Valores de cada linha de banda no ponto do cursor (ou do clique)
    const legendaNoPonto = (param: MouseEventParams<Time>): Legenda => {
      const valor = (s?: ISeriesApi<'Line'>) => {
        const p = s && param.seriesData.get(s);
        return p && 'value' in p ? (p.value as number) : undefined;
      };
      const indice = dadosRef.current.findIndex((c) => c.time === param.time);
      return {
        sup: valor(seriesRef.current.superior),
        med: valor(seriesRef.current.media),
        inf: valor(seriesRef.current.inferior),
        vela: indice >= 0 ? velaComVariacao(dadosRef.current, indice) : undefined,
      };
    };
    chart.subscribeCrosshairMove((param) => {
      if (fixadoRef.current) return;
      if (param.time !== undefined) setLegenda(legendaNoPonto(param));
      else setLegenda({});
    });
    // Clique num candle fixa a legenda naquele dia; novo clique libera o cursor
    chart.subscribeClick((param) => {
      if (param.time === undefined) return;
      fixadoRef.current = !fixadoRef.current;
      setFixado(fixadoRef.current);
      setLegenda(fixadoRef.current ? legendaNoPonto(param) : {});
    });
    chartRef.current = chart;
    return () => {
      marcaRef.current = null;
      chart.remove();
      chartRef.current = null;
    };
  }, []);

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
      return { ...info, priceRange: { minValue: Math.min(info.priceRange.minValue, ...precos), maxValue: Math.max(info.priceRange.maxValue, ...precos) } };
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
        axisLabelVisible: true,
        title: n.rotulo,
      }),
    );
    if (tipo === 'baseline') {
      const base = niveis[0]?.preco ?? dados[dados.length - 1]?.close ?? 0;
      serie.applyOptions({ baseValue: { type: 'price', price: base } });
    }
    if (!marcadoresRef.current) marcadoresRef.current = createSeriesMarkers(serie, []);
    marcadoresRef.current.setMarkers(
      marcadoresDeOperacoes(operacoes, dados, simbolo).map((m) => ({
        time: m.time as UTCTimestamp,
        position: 'aboveBar',
        shape: 'arrowDown',
        color: COR_MEDIA,
        text: m.texto,
      })),
    );
  }, [tipo, dados, niveis, operacoes, simbolo]);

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

  // Ticker de fundo no gráfico, como marca d'água
  useEffect(() => {
    marcaRef.current?.applyOptions({
      lines: simbolo ? [{ text: simbolo, color: 'rgba(127, 127, 127, 0.12)', fontSize: 48 }] : [],
    });
  }, [simbolo]);

  // Bandas: recalculadas com o período e os desvios digitados
  useEffect(() => {
    const s = seriesRef.current;
    dadosRef.current = dados;
    if (!s.superior || dados.length === 0) return;
    const p = Math.max(2, Math.round(parseBR(periodo)) || 20);
    const k = Math.max(0.1, parseBR(desvios) || 2);
    const bandas = calculateBollinger(dados, p, k);
    s.superior.setData(bandas.superior as never);
    s.media?.setData(bandas.media as never);
    s.inferior?.setData(bandas.inferior as never);
    s.banda?.setDados(bandas.superior, bandas.inferior);
    // Parado, a legenda mostra só o nome do indicador; os valores aparecem ao passar o cursor ou segurar no toque
    if (!fixadoRef.current) setLegenda({});
  }, [dados, periodo, desvios]);

  // Janela visível conforme o botão de período
  const aplicarJanela = (valor: string, lista: Candle[]) => {
    const chart = chartRef.current;
    if (!chart || lista.length === 0) return;
    const intervalo = windowInterval(valor, lista[lista.length - 1].time);
    if (!intervalo) {
      chart.timeScale().fitContent();
      return;
    }
    chart.timeScale().setVisibleRange({ from: intervalo.de as UTCTimestamp, to: intervalo.ate as UTCTimestamp });
  };

  // Dados globais novos: atualiza candles, volume e a janela visível
  useEffect(() => {
    const serie = seriesRef.current;
    if (!precos) return;
    fixadoRef.current = false;
    serie.candles?.setData(dados as never);
    serie.volume?.setData(toVolumeBars(precos, COR_VOLUME_ALTA, COR_VOLUME_BAIXA) as never);
    aplicarJanela('6M', dados);
  }, [precos, dados]);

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

  const escolherJanela = (valor: string) => {
    setJanela(valor);
    aplicarJanela(valor, dados);
  };

  return (
    <Stack gap={4} mb={{ base: -4, md: -6 }}>
      <Box>
        <SectionHeader titulo="Gráfico" icone={<LuChartCandlestick />} subtitulo="Bandas de Bollinger sobre os candles diários do ativo"
          explicacao={
              <Explanation titulo="Gráfico"
              fontes={[
              { rotulo: 'MetaTrader 5 (fórmula)', url: 'https://www.metatrader5.com/pt/terminal/help/indicators/trend_indicators/bb' },
              { rotulo: 'InfoMoney (Bandas de Bollinger)', url: 'https://www.infomoney.com.br/?p=400898' },
              { rotulo: 'brapi (histórico)', url: 'https://brapi.dev/docs/acoes/historico' },
              { rotulo: 'Lightweight Charts (TradingView)', url: 'https://tradingview.github.io/lightweight-charts/docs' },
              ]}
              >
              <ExplanationItem icone={<LuChartLine />}>
                <Text mb={2}>
                As bandas de Bollinger mostram o preço em relação a uma média e à volatilidade recente. A linha central é uma média móvel simples,
                normalmente de 20 períodos, e as bandas superior e inferior ficam a um número de desvios padrão acima e abaixo dela, normalmente 2.
                </Text>
              </ExplanationItem>
              <ExplanationItem icone={<LuMousePointerClick />}>
                <Text mb={2}>
                Tocar uma banda indica que o preço está distante da média recente. Isso não é, sozinho, sinal de compra ou de venda. Os candles usam a
                cotação diária retornada pela brapi.
                </Text>
              </ExplanationItem>
              
              <Flex align="center" gap={2} mt={3} mb={1}>
                <Flex as="span" color="pastelGreen.fg" fontSize="lg"><LuLayers /></Flex>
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
              
              <Flex align="center" gap={2} mt={3} mb={1}>
                <Flex as="span" color="pastelGreen.fg" fontSize="lg"><LuListChecks /></Flex>
                <Text fontWeight="semibold">2. Passo a passo de análise</Text>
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
              <b>Confirme com fundamento e liquidez.</b> A análise técnica não substitui a pergunta principal: você aceitaria ser sócio daquela empresa
              no preço do strike? A opção também precisa ter liquidez para entrar e sair antes do vencimento.
              </List.Item>
              </List.Root>
              
              <Flex align="center" gap={2} mt={3} mb={1}>
                <Flex as="span" color="pastelGreen.fg" fontSize="lg"><LuTriangleAlert /></Flex>
                <Text fontWeight="semibold">3. Armadilhas comuns</Text>
              </Flex>
              <List.Root gap={1} ps={5}>
              <List.Item>
              <b>Achar que tocar a banda inferior garante fundo.</b> Em tendências de baixa fortes, o ativo pode encostar ou passar da banda inferior
              várias vezes antes de repicar.
              </List.Item>
              <List.Item>
              <b>Vender PUT colada no preço atual em dia de pânico.</b> A queda eleva o prêmio, mas aumenta muito a chance de exercício em um ativo que
              pode continuar caindo.
              </List.Item>
              <List.Item>
              <b>Ignorar eventos próximos.</b> Balanços, dividendos, ex-dividendos e notícias específicas podem gerar gaps que atravessam as bandas de
              uma vez.
              </List.Item>
              </List.Root>
              
              <ExplanationItem icone={<LuInfo />}>
                <Text fontSize="xs" color="fg.muted" mt={3}>
                Conteúdo educacional. Não é recomendação de investimento. Para comparar setups, combine a posição do preço em relação à banda inferior com
                o delta da opção e com a disposição real de comprar a ação no strike.
                </Text>
              </ExplanationItem>
              </Explanation>
          }
        />
      </Box>

      <Box
        ref={molduraRef}
        mx={{ base: -4, md: -6 }}
        borderWidth="1px"
        rounded="none"
        overflow="hidden"
        bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}
        display={telaCheia ? 'flex' : 'block'}
        flexDirection="column"
        h={telaCheia ? '100dvh' : undefined}
      >
      <Box position="relative" display={telaCheia ? 'flex' : 'block'} flexDirection="column" flex={telaCheia ? '1 1 0' : undefined} minH={telaCheia ? 0 : undefined} overflow={telaCheia ? 'hidden' : 'visible'}>
        <Stack position="absolute" top={2} left={3} zIndex={10} gap={1} maxW="75%" pointerEvents="none">
          {cotacao && (
            <ParametrosPopover
              aberto={painelParametrosAberto}
              onAbertoChange={setPainelParametrosAberto}
              periodo={periodo}
              onPeriodo={setPeriodo}
              desvios={desvios}
              onDesvios={setDesvios}
            >
              <QuoteHeader
                cotacao={cotacao}
                compacto
                acoes={
                  <ChartMenu
                  grupos={[
                    { rotulo: 'Tipo de gráfico', valor: tipo, opcoes: TIPOS_GRAFICO.map((t) => ({ valor: t.valor, rotulo: t.rotulo })), onChange: (v) => setTipo(v as TipoGrafico) },
                    { rotulo: 'Escala de preço', valor: escala, opcoes: ESCALAS.map((e) => ({ valor: e.valor, rotulo: e.rotulo })), onChange: (v) => setEscala(v as EscalaPreco) },
                  ]}
                  acoes={[
                    { valor: 'imagem', rotulo: 'Baixar imagem', icone: <LuCamera />, onSelecionar: baixarImagem },
                    { valor: 'telaCheia', rotulo: telaCheia ? 'Sair da tela cheia' : 'Tela cheia', icone: telaCheia ? <LuMinimize /> : <LuMaximize />, onSelecionar: alternarTelaCheia },
                    { valor: 'parametros', rotulo: 'Período e desvios…', icone: <LuSlidersHorizontal />, onSelecionar: () => setPainelParametrosAberto(true) },
                  ]}
                  />
                }
              />
            </ParametrosPopover>
          )}
        {legenda.vela && (
          <Box alignSelf="flex-start" fontSize="xs">
            <Text as="span" color="fg.muted">Abr </Text>{fmt(legenda.vela.open)}{' '}
            <Text as="span" color="fg.muted">Máx. </Text>{fmt(legenda.vela.high)}{' '}
            <Text as="span" color="fg.muted">Mín. </Text>{fmt(legenda.vela.low)}{' '}
            <Text as="span" color="fg.muted">Fch </Text>{fmt(legenda.vela.close)}
            {legenda.vela.variacao !== undefined && legenda.vela.variacaoPercentual !== undefined && (
              <Text as="span" ml={2} color={corDoValor(legenda.vela.variacao)}>
                {(legenda.vela.variacao > 0 ? '+' : '') + formatNumber(legenda.vela.variacao, 2)} (
                {(legenda.vela.variacaoPercentual > 0 ? '+' : '') + formatPercent(legenda.vela.variacaoPercentual)})
              </Text>
            )}
          </Box>
        )}
        {legenda.sup !== undefined && (
          <Box alignSelf="flex-start" fontSize="xs">
            <Text as="b">BB {periodo || 20} SMA close {desvios || 2}</Text>{' '}
            <Text as="span" color={COR_BAIXA}>{fmt(legenda.sup)}</Text>{' '}
            <Text as="span" color={COR_MEDIA}>{fmt(legenda.med)}</Text>{' '}
            <Text as="span" color={COR_ALTA}>{fmt(legenda.inf)}</Text>
            {fixado && <Text as="span" color="fg.muted"> · fixado</Text>}
          </Box>
        )}
        </Stack>
        <Box ref={divRef} w="100%" h={telaCheia ? undefined : 'auto'} aspectRatio={telaCheia ? undefined : { base: '4/3', md: '5/2' }} flex={telaCheia ? '1 1 0' : undefined} minH={telaCheia ? 0 : undefined} overflow="hidden" />
      </Box>
      <Flex px={3} py={2} borderTopWidth="1px" direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }} justify="space-between" gap={3} bg="bg.subtle" flexShrink={0}>
        <Flex gap={1} wrap="wrap" role="group" aria-label="Período do gráfico">
          {CHART_WINDOWS.map((j) => {
            const ativo = j.valor === janela;
            return (
              <Button
                key={j.valor}
                size="xs"
                variant="ghost"
                colorPalette="pastelGreen"
                color={ativo ? 'pastelGreen.fg' : 'fg.muted'}
                fontWeight={ativo ? 'semibold' : 'normal'}
                aria-pressed={ativo}
                onClick={() => escolherJanela(j.valor)}
              >
                {j.rotulo}
              </Button>
            );
          })}
        </Flex>
        <Flex color="fg.muted" fontSize="sm" whiteSpace="nowrap">{formatarHora(agora)} {rotuloFuso(agora)}</Flex>
      </Flex>
      </Box>

    </Stack>
  );
};

export { BollingerChart };
