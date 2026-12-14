import { position } from './position';
import { positionParams, type PricingParams } from '../simulador/simulator';
import { signed } from '../formatacao/numbers';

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

export { curvasDePrecoEVolatilidade };
