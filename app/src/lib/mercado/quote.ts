// Campos da cotação do ativo na resposta da brapi
type CamposCotacao = {
  shortName?: string;
  longName?: string;
  logourl?: string;
  regularMarketPrice?: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  regularMarketTime?: string;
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
  };
};

export { toQuote };
export type { Cotacao, RespostaCotacao };
