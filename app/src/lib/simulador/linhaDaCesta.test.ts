import { describe, expect, it } from 'vitest';
import { codigoDaOpcao, linhasDaCesta, totaisDaCesta } from './linhaDaCesta';
import type { SavedLeg } from './simulator';

const S = 38.91;
const R = 0.1375;

// Venda de PUT digitada à mão: 200 opções, prêmio de entrada 0,88 e volatilidade de 32,2%
const venda: SavedLeg = { cv: 'venda', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '36,73', entrada: '0,88', vol: '32,2' };
const compra: SavedLeg = { cv: 'compra', qtd: '200', tipo: 'put', venc: '19/02/2027', strike: '35,23', entrada: '0,55', vol: '33,2' };

describe('linhasDaCesta', () => {
  it('venda entra com o prêmio e compra sai, pelo preço de entrada e a quantidade', () => {
    const [linhaVenda, linhaCompra] = linhasDaCesta([venda, compra], { S, r: R }, []);
    expect(linhaVenda.total).toBeCloseTo(176, 6);
    expect(linhaCompra.total).toBeCloseTo(-110, 6);
  });

  it('delta da venda de PUT é positivo e o da compra de PUT é negativo', () => {
    const [linhaVenda, linhaCompra] = linhasDaCesta([venda, compra], { S, r: R }, []);
    expect(linhaVenda.delta).toBeGreaterThan(0);
    expect(linhaCompra.delta).toBeLessThan(0);
  });

  it('as gregas da linha são por opção, como na corretora', () => {
    const [linha] = linhasDaCesta([venda], { S, r: R }, []);
    expect(linha.delta).toBeCloseTo(linha.linha.delta, 9);
    expect(linha.gama).toBeCloseTo(linha.linha.gama, 9);
    expect(linha.qtd).toBe(200);
  });

  it('theta da venda é positivo, pois o tempo trabalha a favor de quem vendeu', () => {
    const [linha] = linhasDaCesta([venda], { S, r: R }, []);
    expect(linha.tetaDia).toBeGreaterThan(0);
  });

  it('opção digitada à mão aparece com código de traço e sem ticker', () => {
    const [linha] = linhasDaCesta([venda], { S, r: R }, []);
    expect(linha.linha.codigo).toBe('—');
    expect(codigoDaOpcao(venda, [])).toBeNull();
  });
});

describe('totaisDaCesta', () => {
  it('soma o total e pondera delta, gama e theta pela quantidade de cada opção', () => {
    const linhas = linhasDaCesta([venda, compra], { S, r: R }, []);
    const totais = totaisDaCesta(linhas);
    expect(totais.total).toBeCloseTo(66, 6);
    expect(totais.delta).toBeCloseTo(linhas[0].delta * 200 + linhas[1].delta * 200, 9);
    expect(totais.gama).toBeCloseTo(linhas[0].gama * 200 + linhas[1].gama * 200, 9);
    expect(totais.tetaDia).toBeCloseTo(linhas[0].tetaDia * 200 + linhas[1].tetaDia * 200, 9);
  });

  it('sem linhas, todos os totais são zero', () => {
    expect(totaisDaCesta([])).toEqual({ total: 0, delta: 0, gama: 0, tetaDia: 0 });
  });
});
