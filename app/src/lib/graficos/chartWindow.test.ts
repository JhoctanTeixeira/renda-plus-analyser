import { describe, expect, it } from 'vitest';
import { minimoNaJanela, windowInterval } from './chartWindow';

const DIA = 86400;

describe('intervaloJanela', () => {
  const fim = Date.UTC(2026, 5, 15) / 1000;

  it('janela em dias recua a quantidade exata de dias a partir do último candle', () => {
    expect(windowInterval('1M', fim)).toEqual({ de: fim - 30 * DIA, ate: fim });
    expect(windowInterval('1A', fim)).toEqual({ de: fim - 365 * DIA, ate: fim });
  });

  it('YTD começa em 1º de janeiro do ano do último candle', () => {
    expect(windowInterval('YTD', fim)).toEqual({ de: Date.UTC(2026, 0, 1) / 1000, ate: fim });
  });

  it('MAX e janela desconhecida mostram tudo (null)', () => {
    expect(windowInterval('MAX', fim)).toBeNull();
    expect(windowInterval('XYZ', fim)).toBeNull();
  });
});

describe('janela 1D e 1S', () => {
  const fim = Date.UTC(2026, 11, 11, 17, 55) / 1000;

  it('1D começa no primeiro candle do último pregão', () => {
    const inicio = Date.UTC(2026, 11, 11, 13, 0) / 1000;
    expect(windowInterval('1D', fim, inicio)).toEqual({ de: inicio, ate: fim });
  });

  it('1D sem o início do pregão recua um dia', () => {
    expect(windowInterval('1D', fim)).toEqual({ de: fim - DIA, ate: fim });
  });

  it('1S recua sete dias', () => {
    expect(windowInterval('1S', fim)).toEqual({ de: fim - 7 * DIA, ate: fim });
  });
});

describe('mínimo da janela', () => {
  const pontos = [
    { time: 0, value: 10 },
    { time: 100 * 86400, value: 50 },
    { time: 200 * 86400, value: 40 },
    { time: 300 * 86400, value: 45 },
  ];

  it('considera só os pontos dentro da janela, não o histórico inteiro', () => {
    expect(minimoNaJanela(pontos, '6M')).toBe(40);
  });

  it('o máximo usa todo o histórico', () => {
    expect(minimoNaJanela(pontos, 'MAX')).toBe(10);
  });

  it('sem pontos, não há mínimo', () => {
    expect(minimoNaJanela([], '6M')).toBeUndefined();
  });
});

