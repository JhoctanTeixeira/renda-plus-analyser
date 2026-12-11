// Campos da cotação do ativo na resposta da brapi
type CamposCotacao = {
  shortName?: string;
  longName?: string;
  logourl?: string;
  regularMarketPrice?: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  regularMarketTime?: string;
  regularMarketOpen?: number;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  fiftyTwoWeekLow?: number;
  fiftyTwoWeekHigh?: number;
  regularMarketVolume?: number;
};

// Resposta do endpoint de cotação da brapi: os campos vêm dentro de "data" (também aceitamos no nível do item)
type RespostaCotacao = {
  results?: ({ symbol?: string; data?: CamposCotacao } & CamposCotacao)[];
};

// Cotação do ativo para o cabeçalho: preço atual e variação do dia
type Cotacao = {
  ticker: string;
  nome: string;
  logo: string | null;
  preco: number;
  variacao: number | null;
  variacaoPercentual: number | null;
  // Horário (ISO, UTC) do último negócio: a brapi o atualiza a cada minuto no pregão
  horarioUltimoNegocio: string | null;
  // Abertura, máxima e mínima do pregão de hoje
  abertura: number | null;
  maxima: number | null;
  minima: number | null;
  // Mínima e máxima dos últimos 52 semanas
  minima52: number | null;
  maxima52: number | null;
  // Quantidade negociada no pregão de hoje
  volume: number | null;
};

// Converte a resposta da brapi em cotação. Sem preço, avisa em vez de devolver valor inventado.
const toQuote = (resposta: RespostaCotacao): Cotacao => {
  const ativo = resposta.results?.[0];
  const campos: CamposCotacao | undefined = ativo?.data ?? ativo;
  if (!ativo || typeof campos?.regularMarketPrice !== 'number') throw new Error('Sem cotação para este ativo.');
  return {
    ticker: ativo.symbol ?? '',
    nome: campos.longName ?? campos.shortName ?? ativo.symbol ?? '',
    logo: campos.logourl ?? null,
    preco: campos.regularMarketPrice,
    variacao: campos.regularMarketChange ?? null,
    variacaoPercentual: campos.regularMarketChangePercent ?? null,
    horarioUltimoNegocio: campos.regularMarketTime ?? null,
    abertura: campos.regularMarketOpen ?? null,
    maxima: campos.regularMarketDayHigh ?? null,
    minima: campos.regularMarketDayLow ?? null,
    minima52: campos.fiftyTwoWeekLow ?? null,
    maxima52: campos.fiftyTwoWeekHigh ?? null,
    volume: campos.regularMarketVolume ?? null,
  };
};

export { toQuote };
export type { Cotacao, RespostaCotacao };
