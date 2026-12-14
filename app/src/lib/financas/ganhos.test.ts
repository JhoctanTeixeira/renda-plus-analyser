import { describe, expect, it } from 'vitest';
import { ganhosPorCorte, indicadoresDeGanhos, type ItemDeGanho } from './ganhos';

const ITENS: ItemDeGanho[] = [
  { ativo: 'PETR4', data: '2026-03-10', tipo: 'PUT', lote: 100, fin: 0.1, finRF: 0.11 },
  { ativo: 'VALE3', data: '2026-03-20', tipo: 'PUT', lote: -40, fin: 0.05, finRF: null },
  { ativo: 'PETR4', data: '', tipo: 'CALL', lote: 20, fin: null, finRF: null },
];

describe('ganhos', () => {
  it('soma o total e calcula o ganho médio por operação', () => {
    const indicadores = indicadoresDeGanhos(ITENS);
    expect(indicadores.total).toBe(80);
    expect(indicadores.ganhoMedio).toBeCloseTo(80 / 3, 6);
  });

  it('acha melhor e pior operação pelo lote', () => {
    const indicadores = indicadoresDeGanhos(ITENS);
    expect(indicadores.melhor?.lote).toBe(100);
    expect(indicadores.pior?.lote).toBe(-40);
  });

  it('calcula o percentual final médio só com as operações que têm o percentual', () => {
    expect(indicadoresDeGanhos(ITENS).finMedio).toBeCloseTo(0.075, 6);
    expect(indicadoresDeGanhos(ITENS).finMedioRF).toBeCloseTo(0.11, 6);
  });

  it('corta por ativo do maior para o menor, por mês em ordem e por tipo', () => {
    expect(ganhosPorCorte(ITENS, 'ativo')[0]).toEqual(['PETR4', 120]);
    expect(ganhosPorCorte(ITENS, 'mes').map(([nome]) => nome)).toEqual(['Sem informação', '03/2026']);
    expect(ganhosPorCorte(ITENS, 'tipo')).toEqual([
      ['PUT', 60],
      ['CALL', 20],
    ]);
  });

  it('sem operações, os indicadores ficam vazios', () => {
    const vazio = indicadoresDeGanhos([]);
    expect(vazio.total).toBe(0);
    expect(vazio.ganhoMedio).toBeNull();
    expect(vazio.melhor).toBeNull();
  });
});
