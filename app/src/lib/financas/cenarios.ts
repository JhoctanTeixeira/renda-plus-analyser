import { position } from './position';
import { positionParams, type PricingParams } from '../simulador/simulator';
import { signed } from '../formatacao/numbers';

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

// Cenário que combina uma variação do preço com uma variação da volatilidade (em pontos percentuais)
type LinhaDePrecoEVolatilidade = LinhaDeCenario & { variacao: number; pontosDeVolatilidade: number };

// Cada variação do preço com cada variação da volatilidade, com a volatilidade nunca abaixo de 1%
const cenariosDePrecoEVolatilidade = (p: PricingParams): LinhaDePrecoEVolatilidade[] =>
  VARIACOES_DO_ATIVO.flatMap((variacao, i) =>
    VARIACOES_DE_VOLATILIDADE_EM_PONTOS.map((pontos, j) => {
      const S = p.S * (1 + variacao);
      const vol = Math.max(0.01, p.vol + pontos / 100);
      return {
        chave: i * VARIACOES_DE_VOLATILIDADE_EM_PONTOS.length + j,
        S,
        vol,
        variacao,
        pontosDeVolatilidade: pontos,
        ...resultadoEm(p, S, vol),
      };
    }),
  );

// Curva do gráfico preço × volatilidade: resultado da posição em cada preço, com um nome para a legenda
export type CurvaDePrecoEVolatilidade = { nome: string; pontos: { S: number; v: number }[] };

// Três curvas no vencimento (volatilidade 5 pontos abaixo, atual e 5 acima) e uma hoje, com a volatilidade atual
const curvasDePrecoEVolatilidade = (p: PricingParams, n = 80): CurvaDePrecoEVolatilidade[] => {
  const minS = p.S * 0.6;
  const maxS = p.S * 1.4;
  const pontosDe = (vol: number, dias: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const S = minS + ((maxS - minS) * i) / n;
      return { S, v: position(positionParams(p), S, vol, dias).pl };
    });
  const rotuloDaVolatilidade = (pontos: number) => (pontos === 0 ? 'vol. atual' : `vol. ${signed(pontos)} p.p.`);
  const noVencimento = [-5, 0, 5].map((pontos) => ({
    nome: `No vencimento, ${rotuloDaVolatilidade(pontos)}`,
    pontos: pontosDe(Math.max(0.01, p.vol + pontos / 100), 0),
  }));
  return [...noVencimento, { nome: 'Hoje, vol. atual', pontos: pontosDe(p.vol, p.diasAte) }];
};

export { cenariosDoAtivo, cenariosDePrecoEVolatilidade, curvasDePrecoEVolatilidade };
export type { LinhaDeCenario, LinhaDePrecoEVolatilidade };
