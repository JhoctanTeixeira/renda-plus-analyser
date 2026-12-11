import { describe, expect, it } from 'vitest';
import { comAlpha } from './cores';

describe('comAlpha', () => {
  it('converte hex em rgba com a transparência pedida', () => {
    expect(comAlpha('#0072B2', 0.5)).toBe('rgba(0, 114, 178, 0.5)');
    expect(comAlpha('#B24700', 0.02)).toBe('rgba(178, 71, 0, 0.02)');
  });
});
