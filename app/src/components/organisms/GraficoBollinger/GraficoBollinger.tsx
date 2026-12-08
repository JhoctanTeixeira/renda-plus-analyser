import { useEffect, useRef, useState } from 'react';
import {
  CandlestickSeries,
  createChart,
  LineSeries,
  PriceScaleMode,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import { Box, Button, Flex, Heading, Input, Stack, Text } from '@chakra-ui/react';
import { buscarHistorico, paraCandles } from '../../../lib/brapi';
import { calcularBollinger, type Candle } from '../../../lib/bollinger';
import { COR_ALTA, COR_BAIXA, COR_GRAFICO, COR_MEDIA } from '../../../lib/constants';
import { useModo } from '../../../lib/useModo';
import { Explica } from '../../molecules/Explica/Explica';
import { Segmentado } from '../../molecules/Segmentado/Segmentado';

const JANELAS: { valor: string; rotulo: string; dias: number | 'ytd' | 'max' }[] = [
  { valor: '1M', rotulo: '1M', dias: 30 },
  { valor: '3M', rotulo: '3M', dias: 91 },
  { valor: '6M', rotulo: '6M', dias: 182 },
  { valor: 'YTD', rotulo: 'YTD', dias: 'ytd' },
  { valor: '1A', rotulo: '1A', dias: 365 },
  { valor: '5A', rotulo: '5A', dias: 5 * 365 },
  { valor: 'MAX', rotulo: 'Máx', dias: 'max' },
];


type Legenda = { sup?: number; med?: number; inf?: number };

const fmt = (v?: number) => (v === undefined ? '-' : v.toFixed(2).replace('.', ','));

const GraficoBollinger = () => {
  const divRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<{
    candles?: ISeriesApi<'Candlestick'>;
    superior?: ISeriesApi<'Line'>;
    media?: ISeriesApi<'Line'>;
    inferior?: ISeriesApi<'Line'>;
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
  const ultimosRef = useRef<Legenda>({});

  // Cria o gráfico uma vez e o destrói ao sair da página
  useEffect(() => {
    if (!divRef.current) return;
    const chart = createChart(divRef.current, { autoSize: true, layout: { background: { color: 'transparent' } } });
    const linha = { lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: false };
    seriesRef.current = {
      candles: chart.addSeries(CandlestickSeries, {
        upColor: COR_ALTA, downColor: COR_BAIXA,
        borderUpColor: COR_ALTA, borderDownColor: COR_BAIXA,
        wickUpColor: COR_ALTA, wickDownColor: COR_BAIXA,
      }),
      superior: chart.addSeries(LineSeries, { ...linha, color: COR_BAIXA }),
      media: chart.addSeries(LineSeries, { ...linha, color: COR_MEDIA }),
      inferior: chart.addSeries(LineSeries, { ...linha, color: COR_ALTA }),
    };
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
    const p = Math.max(2, parseInt(periodo, 10) || 20);
    const k = Math.max(0.1, Number(desvios) || 2);
    const bandas = calcularBollinger(dados, p, k);
    s.superior.setData(bandas.superior as never);
    s.media?.setData(bandas.media as never);
    s.inferior?.setData(bandas.inferior as never);
    const ultimo = (arr: { value: number }[]) => (arr.length ? arr[arr.length - 1].value : undefined);
    ultimosRef.current = { sup: ultimo(bandas.superior), med: ultimo(bandas.media), inf: ultimo(bandas.inferior) };
    setLegenda(ultimosRef.current);
  }, [dados, periodo, desvios]);

  // Janela visível conforme o botão de período
  const aplicarJanela = (valor: string, lista: Candle[]) => {
    const chart = chartRef.current;
    if (!chart || lista.length === 0) return;
    const fim = lista[lista.length - 1].time;
    const dia = 86400;
    const info = JANELAS.find((j) => j.valor === valor);
    if (!info || info.dias === 'max') {
      chart.timeScale().fitContent();
      return;
    }
    const inicio =
      info.dias === 'ytd' ? Date.UTC(new Date(fim * 1000).getUTCFullYear(), 0, 1) / 1000 : fim - info.dias * dia;
    chart.timeScale().setVisibleRange({ from: inicio as UTCTimestamp, to: fim as UTCTimestamp });
  };

  const carregar = async () => {
    const simbolo = ticker.trim().toUpperCase();
    if (!simbolo) {
      setStatus('Informe um ticker.');
      return;
    }
    setStatus('Buscando ' + simbolo + '...');
    try {
      const precos = await buscarHistorico(simbolo, '5y', token.trim() || undefined);
      const lista = paraCandles(precos) as Candle[];
      seriesRef.current.candles?.setData(lista as never);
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
        <Heading size="lg">Gráfico de bandas de Bollinger</Heading>
      </Box>

      <Explica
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
      </Explica>

      <Flex gap={3} wrap="wrap" align="center">
        <Input
          aria-label="Ticker"
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void carregar()}
          placeholder="Ticker"
          width="140px"
          size="sm"
        />
        <Button size="sm" onClick={() => void carregar()}>Carregar</Button>
        <Text fontSize="sm" color="fg.muted">{status}</Text>
      </Flex>

      <Flex gap={3} wrap="wrap" align="center" justify="space-between">
        <Segmentado opcoes={JANELAS.map((j) => ({ valor: j.valor, rotulo: j.rotulo }))} valor={janela} onChange={escolherJanela} rotulo="Período do gráfico" />
        <Flex gap={3} wrap="wrap" align="center" fontSize="sm">
          <label>
            Período{' '}
            <Input type="number" size="sm" width="80px" value={periodo} placeholder="20" min={2} onChange={(e) => setPeriodo(e.target.value)} />
          </label>
          <label>
            Desvios{' '}
            <Input type="number" size="sm" width="80px" value={desvios} placeholder="2" min={0.1} step={0.5} onChange={(e) => setDesvios(e.target.value)} />
          </label>
          <label>
            <input type="checkbox" checked={logaritmica} onChange={(e) => setLogaritmica(e.target.checked)} /> Escala log
          </label>
        </Flex>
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
          <span style={{ color: COR_BAIXA }}>{fmt(legenda.sup)}</span>{' '}
          <span style={{ color: COR_MEDIA }}>{fmt(legenda.med)}</span>{' '}
          <span style={{ color: COR_ALTA }}>{fmt(legenda.inf)}</span>
        </Box>
        <Box ref={divRef} w="100%" h={{ base: '300px', md: '480px' }} rounded="md" />
      </Box>

      <details>
        <summary>Token brapi (opcional)</summary>
        <Input mt={2} size="sm" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token brapi" />
      </details>
    </Stack>
  );
};

export { GraficoBollinger };
