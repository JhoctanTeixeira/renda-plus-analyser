import { describe, expect, it } from 'vitest';
import { interpretarDolar } from './dolar';

describe('interpretarDolar', () => {
  it('usa o último valor publicado da série', () => {
    const r = interpretarDolar([{ data: '11/12/2026', valor: '5.7407' }]);
    expect(r).toEqual({ cotacao: 5.7407, data: '11/12/2026' });
  });

  it('ignora valores vazios ou inválidos e pega o último válido', () => {
    const r = interpretarDolar([
      { data: '10/12/2026', valor: '5.7' },
      { data: '11/12/2026', valor: 'x' },
      { data: '12/12/2026', valor: '0' },
    ]);
    expect(r).toEqual({ cotacao: 5.7, data: '10/12/2026' });
  });

  it('sem valor publicado não devolve cotação', () => {
    expect(interpretarDolar([])).toBeNull();
  });
});
