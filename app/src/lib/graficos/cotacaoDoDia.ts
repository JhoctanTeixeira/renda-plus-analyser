type Candle = { time: number; open: number; high: number; low: number; close: number };
// Dados da cotação usados na barra do dia: horário do último negócio, abertura, máxima, mínima e preço atual
type CotacaoDoDia = { horarioUltimoNegocio: string | null; abertura: number | null; maxima: number | null; minima: number | null; preco: number };

const DIA_EM_SEGUNDOS = 86400;

// Dia (aaaa-mm-dd) de uma barra do histórico, lido em UTC: a barra representa o pregão daquele dia
const diaDaBarra = (segundos: number): string => new Date(segundos * 1000).toISOString().slice(0, 10);

// Dia (aaaa-mm-dd) de Brasília de um instante ISO (UTC-3, sem horário de verão)
const diaDoNegocio = (iso: string): string => new Date(Date.parse(iso) - 3 * 3600_000).toISOString().slice(0, 10);

// Número de dias corridos entre dois dias aaaa-mm-dd
const diasEntre = (inicio: string, fim: string): number =>
  Math.round((Date.parse(fim + 'T00:00:00Z') - Date.parse(inicio + 'T00:00:00Z')) / 86400_000);

// Atualiza a última barra com o preço atual, ou acrescenta a barra do pregão de hoje quando o histórico ainda não a tem
const aplicarCotacaoDoDia = (candles: Candle[], cotacao: CotacaoDoDia | null): Candle[] => {
  const ultima = candles[candles.length - 1];
  if (!ultima || !cotacao?.horarioUltimoNegocio || !(cotacao.preco > 0)) return candles;
  const dias = diasEntre(diaDaBarra(ultima.time), diaDoNegocio(cotacao.horarioUltimoNegocio));
  if (dias < 0) return candles;
  const { preco, maxima, minima } = cotacao;
  if (dias === 0) {
    return [
      ...candles.slice(0, -1),
      {
        ...ultima,
        high: Math.max(ultima.high, maxima ?? preco, preco),
        low: Math.min(ultima.low, minima ?? preco, preco),
        close: preco,
      },
    ];
  }
  const abertura = cotacao.abertura ?? preco;
  return [
    ...candles,
    {
      time: ultima.time + dias * DIA_EM_SEGUNDOS,
      open: abertura,
      high: Math.max(maxima ?? preco, abertura, preco),
      low: Math.min(minima ?? preco, abertura, preco),
      close: preco,
    },
  ];
};

export { aplicarCotacaoDoDia };
export type { CotacaoDoDia };
