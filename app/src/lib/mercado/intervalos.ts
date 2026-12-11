// Tamanhos de candle usados pela barra de tempo. O período (range) pedido para cada um é uma escolha desta aplicação, dentro dos valores aceitos pela API.
// Os limites reais dependem do plano da brapi: intervalo recusado aparece como aviso no gráfico, sem derrubar o restante.
export type Intervalo = {
  valor: string;
  // Valor enviado à brapi no parâmetro interval
  intervalo: string;
  // Valor enviado à brapi no parâmetro range (quanto histórico pedir)
  range: string;
  // Intradiário: candles com hora, atualizados durante o pregão
  intradiario: boolean;
};

// Intervalo diário: vem do histórico global, não de uma consulta à parte
export const INTERVALO_PADRAO = '1d';

const INTERVALO_DIARIO: Intervalo = { valor: INTERVALO_PADRAO, intervalo: '1d', range: '5y', intradiario: false };

export const INTERVALOS: Intervalo[] = [
  { valor: '5m', intervalo: '5m', range: '1mo', intradiario: true },
  { valor: '15m', intervalo: '15m', range: '3mo', intradiario: true },
  { valor: '30m', intervalo: '30m', range: '3mo', intradiario: true },
  INTERVALO_DIARIO,
  { valor: '1wk', intervalo: '1wk', range: 'max', intradiario: false },
  { valor: '1mo', intervalo: '1mo', range: 'max', intradiario: false },
];

// Intervalo pelo valor; valor desconhecido cai no diário
export const intervaloDe = (valor: string): Intervalo => INTERVALOS.find((i) => i.valor === valor) ?? INTERVALO_DIARIO;
