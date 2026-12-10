import { describe, expect, it } from 'vitest';
import { calculateOperation, INITIAL_OPERATIONS } from './operations';

describe('operações', () => {
  it('calcula o lote da primeira operação da planilha', () => {
    const c = calculateOperation(INITIAL_OPERATIONS[0]);
    expect(c.lote).toBeCloseTo((0.63 - 0.05) * 200 * 0.85, 6);
    expect(c.sp).toBeCloseTo(29.98 - 0.63, 6);
  });
  it('sem campos preenchidos, nada é calculado', () => {
    const vazia = { data: '', ativo: '', strike: '', premio: '', custo: '', tipo: 'PUT', multiplicador: '', imposto: '' };
    expect(calculateOperation(vazia).lote).toBeNull();
  });
});
