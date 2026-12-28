import { brapi } from './brapi';

// Gregas e volatilidade implícita da brapi (/api/v2/options/analytics), calculadas no fechamento.
// Sem token, a documentação aceita só o PETR4 como ativo subjacente.
const SUBJACENTE_GRATUITO_OPCOES = 'PETR4';

const podeConsultarOpcoesSemToken = (subjacente: string): boolean => subjacente.trim().toUpperCase() === SUBJACENTE_GRATUITO_OPCOES;

// Campos que o app usa de cada série. Nulos quando a brapi não calcula (ex.: sem negócio no dia), com o motivo em motivoNulo.
type AnaliseDaSerie = {
  simbolo: string;
  lado: 'call' | 'put';
  strike: number | null;
  vencimento: string;
  volatilidadeImplicita: number | null;
  delta: number | null;
  gama: number | null;
  tetaAno: number | null;
  vega: number | null;
  motivoNulo: string | null;
};

type SnapshotBruto = {
  symbol: string;
  side: 'call' | 'put';
  strike: number | null;
  expirationDate: string;
  impliedVolatility: number | null;
  delta: number | null;
  gamma: number | null;
  theta: number | null;
  vega: number | null;
  nullReason: string | null;
};

type RespostaAnalytics = { analytics?: SnapshotBruto[] };

const numeroOuNulo = (valor: unknown): number | null => (typeof valor === 'number' && Number.isFinite(valor) ? valor : null);

// Converte um snapshot da brapi no formato do app. Não calcula nada: só renomeia e garante números ou nulos
const paraAnaliseDaSerie = (s: SnapshotBruto): AnaliseDaSerie => ({
  simbolo: s.symbol,
  lado: s.side,
  strike: numeroOuNulo(s.strike),
  vencimento: s.expirationDate,
  volatilidadeImplicita: numeroOuNulo(s.impliedVolatility),
  delta: numeroOuNulo(s.delta),
  gama: numeroOuNulo(s.gamma),
  tetaAno: numeroOuNulo(s.theta),
  vega: numeroOuNulo(s.vega),
  motivoNulo: s.nullReason ?? null,
});

const analisesDaResposta = (resposta: RespostaAnalytics): AnaliseDaSerie[] => (resposta.analytics ?? []).map(paraAnaliseDaSerie);

// Busca as análises de um vencimento. Recusa outro subjacente antes de chamar a brapi
const fetchAnaliseOpcoes = async (subjacente: string, vencimento: string, signal?: AbortSignal): Promise<AnaliseDaSerie[]> => {
  if (!podeConsultarOpcoesSemToken(subjacente)) {
    throw new Error(`Sem token, as análises de opções só existem para ${SUBJACENTE_GRATUITO_OPCOES}.`);
  }
  const resposta = await brapi.get<RespostaAnalytics>('/v2/options/analytics', {
    params: { underlying: SUBJACENTE_GRATUITO_OPCOES, expirationDate: vencimento },
    signal,
  });
  return analisesDaResposta(resposta);
};

export { SUBJACENTE_GRATUITO_OPCOES, podeConsultarOpcoesSemToken, analisesDaResposta, fetchAnaliseOpcoes };
export type { AnaliseDaSerie, SnapshotBruto };
