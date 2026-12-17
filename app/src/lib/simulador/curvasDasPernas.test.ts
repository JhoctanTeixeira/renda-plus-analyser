import { describe, expect, it } from 'vitest';
import type { SavedCurve } from './curvas';
import {
  alterarVolDaOpcao,
  curvasSemOpcao,
  definicoesDasPernas,
  maiorVencimento,
  pontosDasPernas,
  textoVolDaOpcao,
  type PernaCurva,
} from './curvasDasPernas';

// Opção de exemplo com a mesma forma que a cesta entrega: venda de PUT de strike 37,48, prêmio 0,75 e 200 opções
const perna = (parcial: Partial<PernaCurva> = {}): PernaCurva => ({
  tipo: 'put',
  signed: -1,
  K: 37.48,
  qtd: 200,
  entrada: 0.75,
  r: 0.1375,
  du: 46,
  vol: 0.32,
  venc: '19/02/2027',
  ...parcial,
});

const curva = (parcial: Partial<SavedCurve> = {}): SavedCurve => ({ ver: true, cor: '#123456', tipo: 'pl', data: 'hoje', vol: '', ...parcial });

describe('maiorVencimento', () => {
  it('escolhe o vencimento mais distante entre as opções', () => {
    expect(maiorVencimento(['19/02/2027', '19/01/2027', '19/03/2027'], '16/12/2026')).toBe('19/03/2027');
  });

  it('usa a data inicial quando não há opções', () => {
    expect(maiorVencimento([], '16/12/2026')).toBe('16/12/2026');
  });
});

describe('definicoesDasPernas', () => {
  it('não gera curvas ocultas', () => {
    const defs = definicoesDasPernas('datas', [perna()], [curva({ ver: false }), curva({ tipo: 'delta' })], '16/12/2026', 0.32);
    expect(defs).toHaveLength(1);
    expect(defs[0].tipo).toBe('delta');
  });

  it('a volatilidade digitada numa opção vale só para ela; em branco, a opção usa a sua', () => {
    const linha = curva({ volPorPerna: ['', '25'] });
    const defs = definicoesDasPernas('datas', [perna({ vol: 0.3 }), perna({ vol: 0.35 })], [linha], '16/12/2026', 0.5);
    expect(defs[0].vol).toEqual([0.3, 0.25]);
  });

  it('usa a volatilidade de cada opção quando a linha deixa em branco', () => {
    const defs = definicoesDasPernas('datas', [perna({ vol: 0.3 }), perna({ vol: 0.35 })], [curva()], '16/12/2026', 0.5);
    expect(defs[0].vol).toEqual([0.3, 0.35]);
  });

  it('usa a volatilidade digitada na linha para todas as opções', () => {
    const defs = definicoesDasPernas('datas', [perna({ vol: 0.3 }), perna({ vol: 0.35 })], [curva({ vol: '40' })], '16/12/2026', 0.5);
    expect(defs[0].vol).toEqual([0.4, 0.4]);
  });

  it('no modo de volatilidade, linha em branco segue a volatilidade escolhida no controle', () => {
    const defs = definicoesDasPernas('vol', [perna({ vol: 0.3 }), perna({ vol: 0.35 })], [curva()], '16/12/2026', 0.5);
    expect(defs[0].vol).toEqual([0.5, 0.5]);
    expect(defs[0].nome).toBe('Payoff · hoje · vol 50,0%');
  });

  it('nas linhas de hoje, o prazo de cada opção é o dela', () => {
    const defs = definicoesDasPernas('datas', [perna({ du: 46 }), perna({ du: 80 })], [curva()], '16/12/2026', 0.32);
    expect(defs[0].restante).toEqual([46, 80]);
  });
});

describe('pontosDasPernas', () => {
  it('soma o resultado das opções em cada preço', () => {
    const duas = [perna(), perna({ K: 35.23, entrada: 0.55, signed: 1, vol: 0.33 })];
    const [defTotal] = definicoesDasPernas('datas', duas, [curva()], '16/12/2026', 0.32);
    const somados = pontosDasPernas(duas, 38.91, defTotal);

    const primeira = definicoesDasPernas('datas', [duas[0]], [curva()], '16/12/2026', 0.32)[0];
    const segunda = definicoesDasPernas('datas', [duas[1]], [curva()], '16/12/2026', 0.32)[0];
    const pontosPrimeira = pontosDasPernas([duas[0]], 38.91, primeira);
    const pontosSegunda = pontosDasPernas([duas[1]], 38.91, segunda);

    somados.forEach((ponto, i) => {
      expect(ponto.S).toBeCloseTo(pontosPrimeira[i].S, 10);
      expect(ponto.v).toBeCloseTo(pontosPrimeira[i].v + pontosSegunda[i].v, 6);
    });
  });

  it('a delta da venda de PUT é positiva e a da compra de PUT é negativa', () => {
    const venda = perna();
    const compra = perna({ signed: 1, K: 35.23, entrada: 0.55 });
    const deltaDa = (p: PernaCurva) =>
      pontosDasPernas([p], 38.91, definicoesDasPernas('datas', [p], [curva({ tipo: 'delta' })], '16/12/2026', 0.32)[0])[40].v;
    expect(deltaDa(venda)).toBeGreaterThan(0);
    expect(deltaDa(compra)).toBeLessThan(0);
  });
});

describe('volatilidade de cada opção na curva', () => {
  it('texto da opção cai para a volatilidade da linha quando ela não tem a sua', () => {
    expect(textoVolDaOpcao(curva({ vol: '40' }), 1)).toBe('40');
    expect(textoVolDaOpcao(curva({ vol: '40', volPorPerna: ['', '25'] }), 1)).toBe('25');
  });

  it('digitar numa opção não muda as outras, mesmo as que ainda seguem a linha', () => {
    const linha = curva({ vol: '40' });
    expect(alterarVolDaOpcao(linha, 3, 1, '25')).toEqual(['40', '25', '40']);
  });

  it('remover uma opção tira a volatilidade dela e mantém a das outras', () => {
    const linhas = [curva({ volPorPerna: ['10', '20', '30'] }), curva()];
    expect(curvasSemOpcao(linhas, 1)[0].volPorPerna).toEqual(['10', '30']);
    expect(curvasSemOpcao(linhas, 1)[1]).toEqual(linhas[1]);
  });
});
