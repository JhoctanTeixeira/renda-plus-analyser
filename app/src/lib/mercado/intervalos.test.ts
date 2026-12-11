import { describe, expect, it } from 'vitest';
import { INTERVALOS, intervaloDe } from './intervalos';

describe('intervaloDe', () => {
  it('devolve o intervalo escolhido com o período correspondente', () => {
    expect(intervaloDe('5m')).toMatchObject({ intervalo: '5m', range: '1mo', intradiario: true });
    expect(intervaloDe('1wk')).toMatchObject({ intervalo: '1wk', intradiario: false });
  });

  it('cai no diário quando o valor não existe', () => {
    expect(intervaloDe('xyz').valor).toBe('1d');
  });

  it('cobre os 13 intervalos da brapi, sem repetir o valor', () => {
    const valores = INTERVALOS.map((i) => i.valor);
    expect(valores).toHaveLength(13);
    expect(new Set(valores).size).toBe(13);
  });
});
