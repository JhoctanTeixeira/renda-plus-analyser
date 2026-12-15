// Janelas de tempo do gráfico de candles: quantos dias mostrar a partir do último candle
type ChartWindow = { valor: string; label: string; dias: number | 'ytd' | 'max' | 'sessao' };

type WindowInterval = { de: number; ate: number };

const CHART_WINDOWS: ChartWindow[] = [
  // 1D: último pregão; 1S: última semana. Valem para candles intradiários e também zoomam os demais
  { valor: '1D', label: '1D', dias: 'sessao' },
  { valor: '1S', label: '1S', dias: 7 },
  { valor: '1M', label: '1M', dias: 30 },
  { valor: '3M', label: '3M', dias: 91 },
  { valor: '6M', label: '6M', dias: 182 },
  { valor: 'YTD', label: 'YTD', dias: 'ytd' },
  { valor: '1A', label: '1A', dias: 365 },
  { valor: '5A', label: '5A', dias: 5 * 365 },
  { valor: 'MAX', label: 'Máx', dias: 'max' },
];

const SECONDS_PER_DAY = 86400;

// Intervalo visível em segundos Unix, terminando no último candle; null quando deve mostrar tudo.
// 'inicioSessao' é o primeiro candle do último pregão, usado pela janela 1D (sem ele, vale 1 dia antes do fim)
const windowInterval = (valor: string, fim: number, inicioSessao: number | null = null): WindowInterval | null => {
  const janela = CHART_WINDOWS.find((j) => j.valor === valor);
  if (!janela || janela.dias === 'max') return null;
  const de =
    janela.dias === 'sessao'
      ? (inicioSessao ?? fim - SECONDS_PER_DAY)
      : janela.dias === 'ytd'
        ? Date.UTC(new Date(fim * 1000).getUTCFullYear(), 0, 1) / 1000
        : fim - janela.dias * SECONDS_PER_DAY;
  return { de, ate: fim };
};

// Menor valor dos pontos que caem na janela do período (undefined sem pontos nela)
const minimoNaJanela = (pontos: { time: number; value: number }[], valor: string): number | undefined => {
  if (pontos.length === 0) return undefined;
  const intervalo = windowInterval(valor, pontos[pontos.length - 1].time);
  const visiveis = pontos.filter((ponto) => !intervalo || ponto.time >= intervalo.de);
  return visiveis.length > 0 ? Math.min(...visiveis.map((ponto) => ponto.value)) : undefined;
};

export { CHART_WINDOWS, minimoNaJanela, windowInterval };
export type { ChartWindow, WindowInterval };
