import { describe, expect, it } from 'vitest';
import { CHART_WINDOWS } from './chartWindow';
import { PERIODOS, PERIODO_PADRAO, periodoDe } from './periodos';
import { INTERVALOS, intervaloDe } from '../mercado/intervalos';

describe('periodos da barra de tempo', () => {
  it('cada janela e cada intervalo existem nas suas tabelas', () => {
    for (const periodo of PERIODOS) {
      expect(CHART_WINDOWS.some((j) => j.valor === periodo.janela)).toBe(true);
      expect(INTERVALOS.some((i) => i.valor === periodo.intervalo)).toBe(true);
    }
  });

  it('não repete o valor de nenhum período', () => {
    const valores = PERIODOS.map((p) => p.valor);
    expect(new Set(valores).size).toBe(valores.length);
  });

  it('o período de 1 dia usa candles intradiários; o de 6 meses, diários', () => {
    expect(intervaloDe(periodoDe('1D').intervalo).intradiario).toBe(true);
    expect(intervaloDe(periodoDe('6M').intervalo).intradiario).toBe(false);
  });

  it('valor desconhecido cai no período padrão', () => {
    expect(periodoDe('xyz')).toEqual(PERIODO_PADRAO);
    expect(PERIODO_PADRAO.valor).toBe('6M');
  });
});
