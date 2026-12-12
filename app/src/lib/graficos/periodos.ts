// Períodos da barra de tempo do gráfico: cada botão escolhe a janela visível e o tamanho dos candles
export type Periodo = {
  valor: string;
  label: string;
  // Valor de CHART_WINDOWS: quanto do histórico fica visível
  janela: string;
  // Valor de INTERVALOS: tamanho dos candles
  intervalo: string;
  // Só aparece no desktop; no celular fica de fora (o período escolhido continua aparecendo)
  soNoDesktop?: boolean;
};

const PERIODO_PADRAO: Periodo = { valor: '6M', label: '6M', janela: '6M', intervalo: '1d' };

const PERIODOS: Periodo[] = [
  { valor: '1D', label: '1D', janela: '1D', intervalo: '5m' },
  { valor: '1S', label: '1S', janela: '1S', intervalo: '15m', soNoDesktop: true },
  { valor: '1M', label: '1M', janela: '1M', intervalo: '30m' },
  { valor: '3M', label: '3M', janela: '3M', intervalo: '1d', soNoDesktop: true },
  PERIODO_PADRAO,
  { valor: 'YTD', label: 'YTD', janela: 'YTD', intervalo: '1d', soNoDesktop: true },
  { valor: '1A', label: '1A', janela: '1A', intervalo: '1d' },
  { valor: '5A', label: '5A', janela: '5A', intervalo: '1wk', soNoDesktop: true },
  { valor: 'MAX', label: 'Máx', janela: 'MAX', intervalo: '1mo' },
];

// Período pelo valor escolhido; valor desconhecido cai no padrão (6M)
const periodoDe = (valor: string): Periodo => PERIODOS.find((p) => p.valor === valor) ?? PERIODO_PADRAO;

export { PERIODOS, PERIODO_PADRAO, periodoDe };
