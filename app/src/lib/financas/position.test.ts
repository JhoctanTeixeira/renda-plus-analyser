import { describe, expect, it } from 'vitest';
import { bs } from './blackScholes';
import { position, type ParamsPosicao } from './position';

const VENDA_PUT: ParamsPosicao = { tipo: 'put', signed: -1, K: 36, qtd: 1000, entrada: 1.2, r: 0.1375 };
const COMPRA_CALL: ParamsPosicao = { tipo: 'call', signed: 1, K: 36, qtd: 1000, entrada: 1.2, r: 0.1375 };

describe('position', () => {
  it('o resultado da venda é o inverso do preço da opção menos a entrada, vezes a quantidade', () => {
    const preco = bs('put', 35, 36, 60 / 252, 0.3, 0.1375).preco;
    const r = position(VENDA_PUT, 35, 0.3, 60);
    expect(r.pl).toBeCloseTo(-(preco - 1.2) * 1000, 6);
  });

  it('a compra inverte o sinal do resultado da venda', () => {
    const venda = position(VENDA_PUT, 35, 0.3, 60);
    const compra = position({ ...VENDA_PUT, signed: 1 }, 35, 0.3, 60);
    expect(compra.pl).toBeCloseTo(-venda.pl, 6);
  });

  it('as gregas da venda têm o sinal invertido em relação à compra', () => {
    const venda = position(VENDA_PUT, 35, 0.3, 60);
    const compra = position({ ...VENDA_PUT, signed: 1 }, 35, 0.3, 60);
    expect(venda.delta).toBeCloseTo(-compra.delta, 6);
    expect(venda.vega).toBeCloseTo(-compra.vega, 6);
  });

  it('dias restantes negativos valem como zero (opção vencida)', () => {
    expect(position(COMPRA_CALL, 40, 0.3, -5)).toEqual(position(COMPRA_CALL, 40, 0.3, 0));
  });
});
