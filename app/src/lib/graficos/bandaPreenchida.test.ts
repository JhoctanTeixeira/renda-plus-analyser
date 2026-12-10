import { describe, expect, it } from 'vitest';
import { BandaPreenchida } from './bandaPreenchida';

describe('BandaPreenchida', () => {
  it('guarda a cor e os pontos das bandas superior e inferior', () => {
    const banda = new BandaPreenchida('#0072B2');
    const superior = [{ time: 1, value: 10 }, { time: 2, value: 11 }];
    const inferior = [{ time: 1, value: 8 }, { time: 2, value: 9 }];
    banda.setDados(superior, inferior);
    expect(banda.dados()).toMatchObject({ superior, inferior, cor: '#0072B2' });
  });

  it('começa sem pontos', () => {
    expect(new BandaPreenchida('#000000').dados()).toMatchObject({ superior: [], inferior: [] });
  });
});
