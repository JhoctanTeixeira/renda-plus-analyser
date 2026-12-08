import { bs, type Gregas, type Tipo } from './blackScholes';

// Parâmetros de uma posição: lado (venda inverte o sinal), quantidade, strike, entrada e juros
type ParamsPosicao = { tipo: Tipo; sinal: number; K: number; qtd: number; entrada: number; r: number };

type ResultadoPosicao = { preco: number; pl: number; delta: number; gama: number; teta: number; vega: number };

// Valores e gregas já multiplicados pela quantidade e pelo lado
const posicao = (p: ParamsPosicao, S: number, vol: number, diasRestantes: number): ResultadoPosicao => {
  const g: Gregas = bs(p.tipo, S, p.K, Math.max(0, diasRestantes) / 252, vol, p.r);
  return {
    preco: g.preco,
    pl: p.sinal * (g.preco - p.entrada) * p.qtd,
    delta: p.sinal * p.qtd * g.delta,
    gama: p.sinal * p.qtd * g.gama,
    teta: p.sinal * p.qtd * g.tetaDia,
    vega: p.sinal * p.qtd * g.vega,
  };
};

export { posicao };
export type { ParamsPosicao, ResultadoPosicao };
