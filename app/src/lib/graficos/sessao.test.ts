import { describe, expect, it } from 'vitest';
import { diaDeBrasilia, inicioDoUltimoDia } from './sessao';

// 11/12/2026 10:00 em Brasília é 13:00 UTC
const DEZ_ONZE_10H = Date.UTC(2026, 11, 11, 13, 0) / 1000;
const MIN = 60;

describe('diaDeBrasilia', () => {
  it('usa o dia civil de Brasília, não o de UTC', () => {
    // 22:00 de Brasília do dia 10 ainda é dia 11 em UTC
    expect(diaDeBrasilia(Date.UTC(2026, 11, 11, 1, 0) / 1000)).toBe('2026-12-10');
    expect(diaDeBrasilia(DEZ_ONZE_10H)).toBe('2026-12-11');
  });
});

describe('inicioDoUltimoDia', () => {
  it('acha o primeiro candle do último dia, mesmo com o pregão anterior na série', () => {
    const anterior = [DEZ_ONZE_10H - 2 * 86400, DEZ_ONZE_10H - 2 * 86400 + 5 * MIN];
    const hoje = [DEZ_ONZE_10H, DEZ_ONZE_10H + 5 * MIN, DEZ_ONZE_10H + 10 * MIN];
    const candles = [...anterior, ...hoje].map((time) => ({ time }));
    expect(inicioDoUltimoDia(candles)).toBe(DEZ_ONZE_10H);
  });

  it('devolve null sem candles', () => {
    expect(inicioDoUltimoDia([])).toBeNull();
  });
});
