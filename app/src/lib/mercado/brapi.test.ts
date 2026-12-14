import { describe, expect, it } from 'vitest';
import { toCandles, toVolumeBars, type PriceHistory } from './brapi';

const DIA_COMPLETO: PriceHistory = { date: 1, open: 10, high: 11, low: 9, close: 10, volume: 100 };
const DIA_SEM_PRECO: PriceHistory = { date: 2, open: null, high: null, low: null, close: null, volume: 50 } as unknown as PriceHistory;

describe('toCandles', () => {
  it('deixa de fora dias com preço vazio (null) para o gráfico não falhar', () => {
    const candles = toCandles([DIA_COMPLETO, DIA_SEM_PRECO, { ...DIA_COMPLETO, date: 3 }]);
    expect(candles.map((c) => c.time)).toEqual([1, 3]);
  });
});

describe('toVolumeBars', () => {
  it('não gera barra de volume para dia com preço vazio, para ficar com as mesmas datas dos candles', () => {
    const barras = toVolumeBars([DIA_COMPLETO, DIA_SEM_PRECO], 'alta', 'baixa');
    expect(barras.map((b) => b.time)).toEqual([1]);
  });

  it('pinta de alta quando fecha igual ou acima da abertura, e de baixa quando fecha abaixo', () => {
    const barras = toVolumeBars(
      [
        { date: 2, open: 10, high: 11, low: 9, close: 9, volume: 300 },
        { date: 1, open: 9, high: 11, low: 9, close: 10, volume: 100 },
      ],
      'alta',
      'baixa',
    );
    expect(barras).toEqual([
      { time: 1, value: 100, color: 'alta' },
      { time: 2, value: 300, color: 'baixa' },
    ]);
  });

  it('com cor pela barra anterior, pinta de alta quando fecha acima do fechamento anterior, mesmo abaixo da abertura', () => {
    const barras = toVolumeBars(
      [
        { date: 1, open: 9, high: 11, low: 9, close: 10, volume: 100 },
        { date: 2, open: 11, high: 12, low: 9, close: 10.5, volume: 300 },
        { date: 3, open: 10, high: 11, low: 9, close: 10, volume: 200 },
      ],
      'alta',
      'baixa',
      true,
    );
    expect(barras.map((b) => b.color)).toEqual(['alta', 'alta', 'baixa']);
  });

  it('dia sem volume informado não gera barra', () => {
    const barras = toVolumeBars([{ date: 1, open: 1, high: 1, low: 1, close: 1 }], 'alta', 'baixa');
    expect(barras).toEqual([]);
  });
});

describe('candles', () => {
  it('converte milissegundos, ordena e remove datas repetidas', () => {
    const c = toCandles([
      { date: 2000000000000, open: 2, high: 2, low: 2, close: 2 },
      { date: 1000000000500, open: 1, high: 1, low: 1, close: 1 },
      { date: 1000000000900, open: 1, high: 1, low: 1, close: 1 },
    ]);
    expect(c.map((x) => x.time)).toEqual([1000000000, 2000000000]);
  });
});
