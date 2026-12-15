import { describe, expect, it } from 'vitest';
import { alinharWti, diaDoCandle, lerSerieWti, parametrosWti } from './wti';

// Segundos do meio-dia UTC de uma data aaaa-mm-dd
const seg = (dia: string) => Date.parse(`${dia}T12:00:00Z`) / 1000;

describe('lerSerieWti', () => {
  it('converte o texto em número, ordena por data e descarta valores vazios', () => {
    const serie = lerSerieWti({
      response: {
        data: [
          { period: '2026-12-08', value: '84.21' },
          { period: '2026-12-04', value: '85.15' },
          { period: '2026-12-07', value: '' },
          { period: '2026-12-03', value: 'x' },
        ],
      },
    });
    expect(serie).toEqual([
      { data: '2026-12-04', valor: 85.15 },
      { data: '2026-12-08', valor: 84.21 },
    ]);
  });

  it('devolve lista vazia quando a resposta não tem dados', () => {
    expect(lerSerieWti({})).toEqual([]);
  });
});

describe('parametrosWti', () => {
  it('pede o WTI diário, da data mais recente para a mais antiga, com a chave', () => {
    const p = parametrosWti('CHAVE');
    expect(p).toMatchObject({ api_key: 'CHAVE', frequency: 'daily', 'facets[product][]': 'EPCWTI', 'sort[0][direction]': 'desc' });
  });
});

describe('diaDoCandle', () => {
  it('usa o dia UTC do candle', () => {
    expect(diaDoCandle(seg('2026-12-08'))).toBe('2026-12-08');
  });
});

describe('alinharWti', () => {
  const serie = [
    { data: '2026-12-02', valor: 87.39 },
    { data: '2026-12-04', valor: 85.15 },
    { data: '2026-12-08', valor: 84.21 },
  ];

  it('mantém o último preço em dia sem cotação do WTI', () => {
    const velas = [{ time: seg('2026-12-03') }, { time: seg('2026-12-05') }];
    expect(alinharWti(serie, velas)).toEqual([
      { time: seg('2026-12-03'), value: 87.39, data: '2026-12-02' },
      { time: seg('2026-12-05'), value: 85.15, data: '2026-12-04' },
    ]);
  });

  it('não desenha depois da última data da EIA', () => {
    const velas = [{ time: seg('2026-12-08') }, { time: seg('2026-12-10') }];
    expect(alinharWti(serie, velas).map((p) => p.time)).toEqual([seg('2026-12-08')]);
  });

  it('não desenha antes da primeira data da EIA', () => {
    expect(alinharWti(serie, [{ time: seg('2026-12-01') }])).toEqual([]);
  });

  it('devolve lista vazia sem série', () => {
    expect(alinharWti([], [{ time: seg('2026-12-08') }])).toEqual([]);
  });
});
