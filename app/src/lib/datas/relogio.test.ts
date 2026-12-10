import { describe, expect, it } from 'vitest';
import { formatarHora, rotuloFuso } from './relogio';

describe('formatarHora', () => {
  it('mostra hora, minuto e segundo com dois dígitos', () => {
    expect(formatarHora(new Date(2026, 0, 1, 9, 5, 7))).toBe('09:05:07');
  });
});

describe('rotuloFuso', () => {
  it('fuso de Brasília aparece como UTC-3', () => {
    expect(rotuloFuso({ getTimezoneOffset: () => 180 } as Date)).toBe('UTC-3');
  });
  it('fuso com meia hora aparece com minutos', () => {
    expect(rotuloFuso({ getTimezoneOffset: () => -330 } as Date)).toBe('UTC+5:30');
  });
});
