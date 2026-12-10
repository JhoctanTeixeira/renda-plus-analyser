import { describe, expect, it } from 'vitest';
import { camposMinimosPreenchidos } from './camposMinimosPreenchidos';

describe('camposMinimosPreenchidos', () => {
  it('exige cotação e quantidade', () => {
    expect(camposMinimosPreenchidos('41,18', '1.000')).toBe(true);
    expect(camposMinimosPreenchidos('', '1.000')).toBe(false);
    expect(camposMinimosPreenchidos('41,18', '  ')).toBe(false);
  });
});
