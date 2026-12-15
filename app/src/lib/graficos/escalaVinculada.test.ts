import { describe, expect, it } from 'vitest';
import { mapearEscalaDoPetroleo } from './escalaVinculada';

const estado = { acao: { de: 0, ate: 100 }, petroleo: { de: 60, ate: 140 } };

describe('mapearEscalaDoPetroleo', () => {
  it('sem mudança na escala da ação, o petróleo fica onde estava', () => {
    expect(mapearEscalaDoPetroleo(estado, { de: 0, ate: 100 })).toEqual({ de: 60, ate: 140 });
  });

  it('zoom na ação aplica o mesmo zoom ao petróleo, em torno do centro dele', () => {
    const nova = mapearEscalaDoPetroleo(estado, { de: 25, ate: 75 });
    expect(nova.ate - nova.de).toBeCloseTo(40);
    expect((nova.de + nova.ate) / 2).toBeCloseTo(100);
  });

  it('deslocamento vertical na ação move o petróleo na mesma proporção da própria faixa', () => {
    const nova = mapearEscalaDoPetroleo(estado, { de: 10, ate: 110 });
    expect(nova.de).toBeCloseTo(68);
    expect(nova.ate).toBeCloseTo(148);
  });

  it('faixa de ação vazia não altera o petróleo', () => {
    expect(mapearEscalaDoPetroleo({ acao: { de: 5, ate: 5 }, petroleo: { de: 60, ate: 140 } }, { de: 0, ate: 10 })).toEqual({ de: 60, ate: 140 });
  });
});
