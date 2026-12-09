// Janelas de tempo do gráfico de candles: quantos dias mostrar a partir do último candle
type ChartWindow = { valor: string; rotulo: string; dias: number | 'ytd' | 'max' };

type WindowInterval = { de: number; ate: number };

const CHART_WINDOWS: ChartWindow[] = [
  { valor: '1M', rotulo: '1M', dias: 30 },
  { valor: '3M', rotulo: '3M', dias: 91 },
  { valor: '6M', rotulo: '6M', dias: 182 },
  { valor: 'YTD', rotulo: 'YTD', dias: 'ytd' },
  { valor: '1A', rotulo: '1A', dias: 365 },
  { valor: '5A', rotulo: '5A', dias: 5 * 365 },
  { valor: 'MAX', rotulo: 'Máx', dias: 'max' },
];

const SECONDS_PER_DAY = 86400;

// Intervalo visível em segundos Unix, terminando no último candle; null quando deve mostrar tudo
const windowInterval = (valor: string, fim: number): WindowInterval | null => {
  const janela = CHART_WINDOWS.find((j) => j.valor === valor);
  if (!janela || janela.dias === 'max') return null;
  const de =
    janela.dias === 'ytd'
      ? Date.UTC(new Date(fim * 1000).getUTCFullYear(), 0, 1) / 1000
      : fim - janela.dias * SECONDS_PER_DAY;
  return { de, ate: fim };
};

export { CHART_WINDOWS, windowInterval };
export type { ChartWindow, WindowInterval };
