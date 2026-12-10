import { describe, expect, it } from 'vitest';
import { entradasValidas } from './entradasValidas';
import type { CamposCalculadora } from '../types/ReturnCalculator.types';

const BASE: CamposCalculadora = { premio: '1,5', qtd: '1.000', strike: '30', garantiaManual: '', recompra: '', dias: '' };

describe('entradasValidas', () => {
  it('aceita prêmio, quantidade e strike válidos com os opcionais vazios', () => {
    expect(entradasValidas(BASE)).toBe(true);
  });

  it('recusa quantidade decimal e quantidade zero', () => {
    expect(entradasValidas({ ...BASE, qtd: '10,5' })).toBe(false);
    expect(entradasValidas({ ...BASE, qtd: '0' })).toBe(false);
  });

  it('recusa dias decimais e garantia zero quando preenchidos', () => {
    expect(entradasValidas({ ...BASE, dias: '30,5' })).toBe(false);
    expect(entradasValidas({ ...BASE, garantiaManual: '0' })).toBe(false);
  });
});
