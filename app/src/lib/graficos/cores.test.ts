import { describe, expect, it } from 'vitest';
import { comAlpha, ehCorValida } from './cores';

describe('comAlpha', () => {
  it('converte hex em rgba com a transparência pedida', () => {
    expect(comAlpha('#0072B2', 0.5)).toBe('rgba(0, 114, 178, 0.5)');
    expect(comAlpha('rgba(0, 114, 178, 0.4)', 0.5)).toBe('rgba(0, 114, 178, 0.5)');
    expect(comAlpha('#B24700', 0.02)).toBe('rgba(178, 71, 0, 0.02)');
  });
});

describe('ehCorValida', () => {
  it('aceita hex de 6 dígitos e rgba com transparência', () => {
    expect(ehCorValida('#0072B2')).toBe(true);
    expect(ehCorValida('rgba(0, 114, 178, 0.4)')).toBe(true);
  });

  it('recusa valores que não são cor', () => {
    expect(ehCorValida('#abc')).toBe(false);
    expect(ehCorValida('azul')).toBe(false);
    expect(ehCorValida(3)).toBe(false);
  });
});
