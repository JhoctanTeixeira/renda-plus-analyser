// Resposta do endpoint de cotação da brapi (só os campos que o site usa)
type RespostaCotacao = {
  results?: {
    symbol?: string;
    shortName?: string;
    longName?: string;
    logourl?: string;
    regularMarketPrice?: number;
    regularMarketChange?: number;
    regularMarketChangePercent?: number;
  }[];
};

// Cotação do ativo para o cabeçalho: preço atual e variação do dia
type Cotacao = {
  ticker: string;
  nome: string;
  logo: string | null;
  preco: number;
  variacao: number | null;
  variacaoPercentual: number | null;
};

// Converte a resposta da brapi em cotação. Sem preço, avisa em vez de devolver valor inventado.
const toQuote = (resposta: RespostaCotacao): Cotacao => {
  const ativo = resposta.results?.[0];
  if (!ativo || typeof ativo.regularMarketPrice !== 'number') throw new Error('Sem cotação para este ativo.');
  return {
    ticker: ativo.symbol ?? '',
    nome: ativo.longName ?? ativo.shortName ?? ativo.symbol ?? '',
    logo: ativo.logourl ?? null,
    preco: ativo.regularMarketPrice,
    variacao: ativo.regularMarketChange ?? null,
    variacaoPercentual: ativo.regularMarketChangePercent ?? null,
  };
};

export { toQuote };
export type { Cotacao, RespostaCotacao };
