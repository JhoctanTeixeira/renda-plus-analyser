import { position } from './position';
import { positionParams, type PricingParams } from '../simulador/simulator';

// Uma linha de cenário: resultado hoje e no vencimento, com o preço e a volatilidade usados
type LinhaDeCenario = { chave: number; S: number; vol: number; plHoje: number; plVencimento: number };

const VARIACOES_DO_ATIVO = [-0.1, -0.05, 0.05, 0.1];
const VARIACOES_DE_VOLATILIDADE_EM_PONTOS = [-5, 5];

// Resultado da posição em um preço e volatilidade, hoje (com o prazo restante) e no vencimento
const resultadoEm = (p: PricingParams, S: number, vol: number): Pick<LinhaDeCenario, 'plHoje' | 'plVencimento'> => ({
  plHoje: position(positionParams(p), S, vol, p.diasAte).pl,
  plVencimento: position(positionParams(p), S, vol, 0).pl,
});

// Cenários de variação do preço do ativo, com a volatilidade atual
const cenariosDoAtivo = (p: PricingParams): LinhaDeCenario[] =>
  VARIACOES_DO_ATIVO.map((variacao) => {
    const S = p.S * (1 + variacao);
    return { chave: variacao, S, vol: p.vol, ...resultadoEm(p, S, p.vol) };
  });

// Cenários de variação da volatilidade, com o preço atual do ativo; a volatilidade nunca fica abaixo de 1%
const cenariosDeVolatilidade = (p: PricingParams): LinhaDeCenario[] =>
  VARIACOES_DE_VOLATILIDADE_EM_PONTOS.map((pontos) => {
    const vol = Math.max(0.01, p.vol + pontos / 100);
    return { chave: pontos, S: p.S, vol, ...resultadoEm(p, p.S, vol) };
  });

export { cenariosDoAtivo, cenariosDeVolatilidade };
export type { LinhaDeCenario };
