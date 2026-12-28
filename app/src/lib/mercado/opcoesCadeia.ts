import { brapi } from './brapi';
import { podeConsultarOpcoesSemToken } from './opcoesAnalytics';

// Série negociada da brapi: strike, ticker (ex.: PETRN416) e último negócio (null sem negócio no pregão)
export type SerieDaBrapi = { strike: number; simbolo: string; ultimo?: number | null };

// Série da cadeia com os campos de negociação do último pregão
export type SerieCadeia = {
  simbolo: string;
  lado: 'call' | 'put';
  strike: number;
  vencimento: string;
  estilo: 'A' | 'E';
  ultimo: number | null;
  dataHora: string | null;
  negocios: number | null;
  volumeFinanceiro: number | null;
};

type SerieDaResposta = {
  symbol: string;
  side: string;
  strike: number;
  expirationDate: string;
  optionStyle?: string;
  close?: number | null;
  lastTradeDate?: string | null;
  trades?: number | null;
  financialVolume?: number | null;
};

// Cadeia completa de um vencimento (AAAA-MM-DD), com ambos os lados, ordenada por strike. Sem token, só o subjacente gratuito.
const fetchCadeiaCompleta = async (subjacente: string, vencimentoIso: string, signal?: AbortSignal): Promise<SerieCadeia[]> => {
  if (!podeConsultarOpcoesSemToken(subjacente)) return [];
  const resposta = await brapi.get<{ series?: SerieDaResposta[] }>('/v2/options/chain', {
    params: { underlying: subjacente.trim().toUpperCase(), expirationDate: vencimentoIso },
    signal,
  });
  return (resposta.series ?? [])
    .map((s) => ({
      simbolo: s.symbol,
      lado: s.side === 'call' ? ('call' as const) : ('put' as const),
      strike: s.strike,
      vencimento: s.expirationDate,
      estilo: s.optionStyle === 'american' ? ('A' as const) : ('E' as const),
      ultimo: s.close ?? null,
      dataHora: s.lastTradeDate ?? null,
      negocios: s.trades ?? null,
      volumeFinanceiro: s.financialVolume ?? null,
    }))
    .sort((a, b) => a.strike - b.strike);
};

// Séries de um lado (strike e ticker), da cadeia completa
const fetchSeriesOpcoes = async (subjacente: string, vencimentoIso: string, lado: 'call' | 'put', signal?: AbortSignal): Promise<SerieDaBrapi[]> =>
  (await fetchCadeiaCompleta(subjacente, vencimentoIso, signal))
    .filter((s) => s.lado === lado)
    .map((s) => ({ strike: s.strike, simbolo: s.simbolo, ultimo: s.ultimo }));

// Posição em aberto de uma série: contratos cobertos, descobertos e bloqueados (travados)
export type PosicaoDaSerie = { simbolo: string; coberto: number | null; descoberto: number | null; travado: number | null };

// Posições em aberto de um vencimento (AAAA-MM-DD), por série. Sem token, só o subjacente gratuito
const fetchPosicoesOpcoes = async (subjacente: string, vencimentoIso: string, signal?: AbortSignal): Promise<PosicaoDaSerie[]> => {
  if (!podeConsultarOpcoesSemToken(subjacente)) return [];
  const resposta = await brapi.get<{
    positions?: { symbol: string; coveredQuantity?: number | null; uncoveredQuantity?: number | null; blockedQuantity?: number | null }[];
  }>('/v2/options/positions', { params: { underlying: subjacente.trim().toUpperCase(), expirationDate: vencimentoIso }, signal });
  return (resposta.positions ?? []).map((p) => ({
    simbolo: p.symbol,
    coberto: p.coveredQuantity ?? null,
    descoberto: p.uncoveredQuantity ?? null,
    travado: p.blockedQuantity ?? null,
  }));
};

// Vencimentos (AAAA-MM-DD) do subjacente
const fetchVencimentosOpcoes = async (subjacente: string, signal?: AbortSignal): Promise<string[]> => {
  if (!podeConsultarOpcoesSemToken(subjacente)) return [];
  const resposta = await brapi.get<{ expirations?: string[] }>('/v2/options/expirations', {
    params: { underlying: subjacente.trim().toUpperCase() },
    signal,
  });
  return resposta.expirations ?? [];
};

export { fetchCadeiaCompleta, fetchPosicoesOpcoes, fetchSeriesOpcoes, fetchVencimentosOpcoes };
