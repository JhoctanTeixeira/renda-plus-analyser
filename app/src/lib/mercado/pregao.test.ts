import { describe, expect, it } from 'vitest';
import { esperaAtePregao, esperaProximaCotacao, estaNoPregao, horaDeBrasilia } from './pregao';

// Horário de Brasília convertido para UTC (+3 h)
const brasilia = (dia: number, hora: number, minuto = 0) => Date.UTC(2026, 11, dia, hora + 3, minuto);

describe('estaNoPregao', () => {
  it('quinta-feira às 10h e às 17h29 de Brasília está aberto', () => {
    expect(estaNoPregao(brasilia(10, 10))).toBe(true);
    expect(estaNoPregao(brasilia(10, 17, 29))).toBe(true);
  });

  it('fecha às 17h30, e antes das 10h está fechado', () => {
    expect(estaNoPregao(brasilia(10, 17, 30))).toBe(false);
    expect(estaNoPregao(brasilia(10, 9, 59))).toBe(false);
  });

  it('fim de semana e feriado da B3 ficam fechados', () => {
    expect(estaNoPregao(brasilia(12, 11))).toBe(false); // sábado
    expect(estaNoPregao(brasilia(13, 11))).toBe(false); // domingo
    expect(estaNoPregao(brasilia(24, 11))).toBe(false); // véspera de Natal (feriado da B3)
  });
});

describe('esperaAtePregao', () => {
  it('depois do fechamento de quinta, espera até a abertura de sexta (16 h)', () => {
    expect(esperaAtePregao(brasilia(10, 18))).toBe(16 * 3600_000);
  });

  it('de sexta à noite, espera até a abertura de segunda (64 h)', () => {
    expect(esperaAtePregao(brasilia(11, 18))).toBe(64 * 3600_000);
  });

  it('já aberto, não espera', () => {
    expect(esperaAtePregao(brasilia(10, 11))).toBe(0);
  });
});

describe('esperaProximaCotacao', () => {
  const ultimo = '2026-12-11T16:30:30.000Z';
  const instante = Date.parse(ultimo);

  it('sem horário de negócio, consulta a cada minuto', () => {
    expect(esperaProximaCotacao(null, instante)).toBe(60_000);
  });

  it('70 s depois do último negócio: consulta 10 s depois do minuto seguinte', () => {
    expect(esperaProximaCotacao(ultimo, instante + 10_000)).toBe(60_000);
  });

  it('se a consulta chegou antes da publicação, tenta de novo em 10 s', () => {
    expect(esperaProximaCotacao(ultimo, instante + 75_000)).toBe(10_000);
  });

  it('horário de negócio com mais de 5 minutos volta à consulta de um minuto', () => {
    expect(esperaProximaCotacao(ultimo, instante + 6 * 60_000)).toBe(60_000);
  });
});

describe('horaDeBrasilia', () => {
  it('converte o horário UTC da brapi para o de Brasília', () => {
    expect(horaDeBrasilia('2026-12-11T16:30:30.000Z')).toBe('13:30:30');
  });
});
