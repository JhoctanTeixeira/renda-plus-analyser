import { describe, expect, it } from 'vitest';
import { toVolumeBars } from './brapi';

describe('toVolumeBars', () => {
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

  it('dia sem volume informado não gera barra', () => {
    const barras = toVolumeBars([{ date: 1, open: 1, high: 1, low: 1, close: 1 }], 'alta', 'baixa');
    expect(barras).toEqual([]);
  });
});
