// Intervalos de candle da brapi. O período (range) pedido para cada um é uma escolha desta aplicação, dentro dos valores aceitos pela API.
// Os limites reais dependem do plano da brapi: intervalo recusado aparece como aviso no gráfico, sem derrubar o restante.
export type Intervalo = {
  valor: string;
  label: string;
  // Valor enviado à brapi no parâmetro interval
  intervalo: string;
  // Valor enviado à brapi no parâmetro range (quanto histórico pedir)
  range: string;
  // Intradiário: candles com hora, atualizados durante o pregão
  intradiario: boolean;
};

export const INTERVALOS: Intervalo[] = [
  { valor: '1m', label: '1 min', intervalo: '1m', range: '7d', intradiario: true },
  { valor: '2m', label: '2 min', intervalo: '2m', range: '1mo', intradiario: true },
  { valor: '5m', label: '5 min', intervalo: '5m', range: '1mo', intradiario: true },
  { valor: '15m', label: '15 min', intervalo: '15m', range: '3mo', intradiario: true },
  { valor: '30m', label: '30 min', intervalo: '30m', range: '3mo', intradiario: true },
  { valor: '60m', label: '60 min', intervalo: '60m', range: '6mo', intradiario: true },
  { valor: '90m', label: '90 min', intervalo: '90m', range: '6mo', intradiario: true },
  { valor: '1h', label: '1 hora', intervalo: '1h', range: '6mo', intradiario: true },
  { valor: '1d', label: '1 dia', intervalo: '1d', range: '5y', intradiario: false },
  { valor: '5d', label: '5 dias', intervalo: '5d', range: '5y', intradiario: false },
  { valor: '1wk', label: '1 semana', intervalo: '1wk', range: 'max', intradiario: false },
  { valor: '1mo', label: '1 mês', intervalo: '1mo', range: 'max', intradiario: false },
  { valor: '3mo', label: '3 meses', intervalo: '3mo', range: 'max', intradiario: false },
];

export const INTERVALO_PADRAO = '1d';

// Intervalo pelo valor escolhido; valor desconhecido cai no diário
export const intervaloDe = (valor: string): Intervalo => INTERVALOS.find((i) => i.valor === valor) ?? INTERVALOS[8];
