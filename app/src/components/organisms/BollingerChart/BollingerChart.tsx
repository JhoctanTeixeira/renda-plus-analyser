import { NumericInput } from '../../atoms/NumericInput/NumericInput';
import { useEffect, useRef, useState } from 'react';
import {
  CandlestickSeries,
  createChart,
  HistogramSeries,
  LineSeries,
  LineStyle,
  PriceScaleMode,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import { Box, Button, Flex, Input, List, Stack, Text } from '@chakra-ui/react';
import { fetchHistory, toCandles, toVolumeBars } from '../../../lib/brapi';
import { BandaPreenchida } from '../../../lib/bandaPreenchida';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { calculateBollinger, type Candle } from '../../../lib/bollinger';
import { COR_ALTA, COR_BAIXA, COR_BANDA, COR_FUNDO, COR_GRAFICO, COR_MEDIA, COR_VOLUME_ALTA, COR_VOLUME_BAIXA } from '../../../lib/constants';
import { LuDownload, LuMaximize, LuMinimize, LuChartCandlestick } from 'react-icons/lu';
import { formatNumber, parseBR } from '../../../lib/numbers';
import { windowInterval, CHART_WINDOWS } from '../../../lib/chartWindow';
import { formatarHora, rotuloFuso } from '../../../lib/relogio';
import { useModo } from '../../../lib/useModo';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';

type Legenda = { sup?: number; med?: number; inf?: number };

const fmt = (v?: number) => (v === undefined ? '-' : formatNumber(v, 2));

const BollingerChart = () => {
  const divRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<{
    candles?: ISeriesApi<'Candlestick'>;
    superior?: ISeriesApi<'Line'>;
    media?: ISeriesApi<'Line'>;
    inferior?: ISeriesApi<'Line'>;
    volume?: ISeriesApi<'Histogram'>;
    banda?: BandaPreenchida;
  }>({});

  const { modo } = useModo();
  const [ticker, setTicker] = useState('PETR4');
  const [token, setToken] = useState('');
  const [periodo, setPeriodo] = useState('');
  const [desvios, setDesvios] = useState('');
  const [logaritmica, setLogaritmica] = useState(false);
  const [janela, setJanela] = useState('6M');
  const [dados, setDados] = useState<Candle[]>([]);
  const [status, setStatus] = useState('');
  const [legenda, setLegenda] = useState<Legenda>({});
  const [agora, setAgora] = useState(() => new Date());
  const molduraRef = useRef<HTMLDivElement>(null);
  const [telaCheia, setTelaCheia] = useState(false);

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
  const ultimosRef = useRef<Legenda>({});

  // Cria o gráfico uma vez e o destrói ao sair da página
  useEffect(() => {
    if (!divRef.current) return;
    const chart = createChart(divRef.current, {
      autoSize: true,
      layout: { background: { color: 'transparent' } },
      crosshair: { vertLine: { style: LineStyle.Dashed }, horzLine: { style: LineStyle.Dashed } },
    });
    // Candles ocupam a parte de cima; o volume fica numa faixa embaixo
    chart.priceScale('right').applyOptions({ scaleMargins: { top: 0.06, bottom: 0.26 } });
    const linha = { lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: true };
    seriesRef.current = {
      candles: chart.addSeries(CandlestickSeries, {
        upColor: COR_ALTA, downColor: COR_BAIXA,
        borderUpColor: COR_ALTA, borderDownColor: COR_BAIXA,
        wickUpColor: COR_ALTA, wickDownColor: COR_BAIXA,
      }),
      superior: chart.addSeries(LineSeries, { ...linha, color: COR_BAIXA }),
      media: chart.addSeries(LineSeries, { ...linha, color: COR_MEDIA }),
      inferior: chart.addSeries(LineSeries, { ...linha, color: COR_ALTA }),
      volume: chart.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'volume', lastValueVisible: false, priceLineVisible: false }),
      banda: new BandaPreenchida(COR_BANDA),
    };
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
    seriesRef.current.superior?.attachPrimitive(seriesRef.current.banda as BandaPreenchida);
    chart.subscribeCrosshairMove((param) => {
      const valor = (s?: ISeriesApi<'Line'>) => {
        const p = s && param.seriesData.get(s);
        return p && 'value' in p ? (p.value as number) : undefined;
      };
      if (param.time !== undefined) {
        setLegenda({ sup: valor(seriesRef.current.superior), med: valor(seriesRef.current.media), inf: valor(seriesRef.current.inferior) });
      } else {
        setLegenda(ultimosRef.current);
      }
    });
    chartRef.current = chart;
    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, []);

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

  // Escala logarítmica
  useEffect(() => {
    chartRef.current?.applyOptions({
      rightPriceScale: { mode: logaritmica ? PriceScaleMode.Logarithmic : PriceScaleMode.Normal },
    });
  }, [logaritmica]);

  // Bandas: recalculadas com o período e os desvios digitados
  useEffect(() => {
    const s = seriesRef.current;
    if (!s.superior || dados.length === 0) return;
    const p = Math.max(2, Math.round(parseBR(periodo)) || 20);
    const k = Math.max(0.1, parseBR(desvios) || 2);
    const bandas = calculateBollinger(dados, p, k);
    s.superior.setData(bandas.superior as never);
    s.media?.setData(bandas.media as never);
    s.inferior?.setData(bandas.inferior as never);
    s.banda?.setDados(bandas.superior, bandas.inferior);
    const ultimo = (arr: { value: number }[]) => (arr.length ? arr[arr.length - 1].value : undefined);
    ultimosRef.current = { sup: ultimo(bandas.superior), med: ultimo(bandas.media), inf: ultimo(bandas.inferior) };
    setLegenda(ultimosRef.current);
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

  const carregar = async () => {
    const simbolo = ticker.trim().toUpperCase();
    if (!simbolo) {
      setStatus('Informe um ticker.');
      return;
    }
    setStatus('Buscando ' + simbolo + '...');
    try {
      const precos = await fetchHistory(simbolo, '5y', token.trim() || undefined);
      const lista = toCandles(precos) as Candle[];
      seriesRef.current.candles?.setData(lista as never);
      seriesRef.current.volume?.setData(toVolumeBars(precos, COR_VOLUME_ALTA, COR_VOLUME_BAIXA) as never);
      setDados(lista);
      setJanela('6M');
      aplicarJanela('6M', lista);
      setStatus(simbolo + ': ' + lista.length + ' candles diários');
    } catch (e) {
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  // Carrega ao abrir a página (adiado para depois da renderização inicial)
  useEffect(() => {
    const t = window.setTimeout(() => void carregar(), 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const escolherJanela = (valor: string) => {
    setJanela(valor);
    aplicarJanela(valor, dados);
  };

  return (
    <Stack gap={4}>
      <Box>
        <SectionHeader titulo="Gráfico" icone={<LuChartCandlestick />} subtitulo="Bandas de Bollinger sobre os candles diários do ativo" />
      </Box>

      <Explanation
        fontes={[
          { rotulo: 'MetaTrader 5 (fórmula)', url: 'https://www.metatrader5.com/pt/terminal/help/indicators/trend_indicators/bb' },
          { rotulo: 'InfoMoney (Bandas de Bollinger)', url: 'https://www.infomoney.com.br/?p=400898' },
          { rotulo: 'brapi (histórico)', url: 'https://brapi.dev/docs/acoes/historico' },
          { rotulo: 'Lightweight Charts (TradingView)', url: 'https://tradingview.github.io/lightweight-charts/docs' },
        ]}
      >
        <Text mb={2}>
          As bandas de Bollinger mostram o preço em relação a uma média e à volatilidade recente. A linha central é uma média móvel simples,
          normalmente de 20 períodos, e as bandas superior e inferior ficam a um número de desvios padrão acima e abaixo dela, normalmente 2.
        </Text>
        <Text mb={2}>
          Tocar uma banda indica que o preço está distante da média recente. Isso não é, sozinho, sinal de compra ou de venda. Os candles usam a
          cotação diária retornada pela brapi.
        </Text>

        <Text fontWeight="semibold" mt={3} mb={1}>1. O papel de cada linha na venda de PUT</Text>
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

        <Text fontWeight="semibold" mt={3} mb={1}>2. Passo a passo de análise</Text>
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

        <Text fontWeight="semibold" mt={3} mb={1}>3. Armadilhas comuns</Text>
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

        <Text fontSize="xs" color="fg.muted" mt={3}>
          Conteúdo educacional. Não é recomendação de investimento. Para comparar setups, combine a posição do preço em relação à banda inferior com
          o delta da opção e com a disposição real de comprar a ação no strike.
        </Text>
      </Explanation>

      <Flex gap={3} wrap="wrap" align="center">
        <Input bg="pastelGreen.subtle" borderColor="pastelGreen.solid"
          aria-label="Ticker"
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void carregar()}
          placeholder="Ticker"
          width={{ base: '100%', sm: '140px' }}
          size="sm"
        />
        <Button colorPalette="pastelGreen" size="sm" w={{ base: '100%', sm: 'auto' }} onClick={() => void carregar()}><LuDownload /> Carregar</Button>
        <Text fontSize="sm" color="fg.muted">{status}</Text>
      </Flex>


      <Box ref={molduraRef} borderWidth="1px" rounded="md" overflow="hidden" bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}>
        <Flex px={3} py={2} borderBottomWidth="1px" gap={3} wrap="wrap" align="center" bg="bg.subtle" fontSize="sm">
        <Flex gap={3} wrap="wrap" align="center" fontSize="sm">
          <Flex as="label" align="center" gap={2}>
            Período
            <NumericInput valor={periodo} onMudar={setPeriodo} casas={0} placeholder="20" nomeAcessivel="Período" largura="72px" />
          </Flex>
          <Flex as="label" align="center" gap={2}>
            Desvios
            <NumericInput valor={desvios} onMudar={setDesvios} casas={1} placeholder="2" nomeAcessivel="Desvios" largura="72px" />
          </Flex>
          <CheckboxField marcado={logaritmica} onMudar={setLogaritmica} rotulo="Escala log" nomeAcessivel="Escala log" />
        </Flex>
          <Button
            size="xs"
            variant="outline"
            colorPalette="pastelGreen"
            ml={{ base: 0, sm: 'auto' }}
            w={{ base: '100%', sm: 'auto' }}
            onClick={alternarTelaCheia}
            aria-label={telaCheia ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            {telaCheia ? <LuMinimize /> : <LuMaximize />}
            {telaCheia ? 'Sair' : 'Tela cheia'}
          </Button>
        </Flex>
      <Box position="relative">
        <Box
          position="absolute"
          top={2}
          left={3}
          zIndex={2}
          fontSize="xs"
          bg="bg.subtle"
          px={2}
          py={1}
          rounded="sm"
          pointerEvents="none"
        >
          <b>BB {periodo || 20} SMA close {desvios || 2}</b>{' '}
          <Text as="span" color={COR_BAIXA}>{fmt(legenda.sup)}</Text>{' '}
          <Text as="span" color={COR_MEDIA}>{fmt(legenda.med)}</Text>{' '}
          <Text as="span" color={COR_ALTA}>{fmt(legenda.inf)}</Text>
        </Box>
        <Box ref={divRef} w="100%" h={telaCheia ? 'calc(100vh - 120px)' : { base: '300px', md: '480px' }} />
      </Box>
      <Flex px={3} py={2} borderTopWidth="1px" direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }} justify="space-between" gap={3} bg="bg.subtle">
        <SegmentedControl opcoes={CHART_WINDOWS.map((j) => ({ valor: j.valor, rotulo: j.rotulo }))} valor={janela} onChange={escolherJanela} rotulo="Período do gráfico" />
        <Text fontSize="sm" color="fg.muted" whiteSpace="nowrap" textAlign={{ base: 'center', md: 'left' }}>{formatarHora(agora)} {rotuloFuso(agora)}</Text>
      </Flex>
      </Box>

      <Collapsible titulo="Token brapi (opcional)">
        <Input bg="pastelGreen.subtle" borderColor="pastelGreen.solid"  size="sm" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token brapi" />
      </Collapsible>

    </Stack>
  );
};

export { BollingerChart };
