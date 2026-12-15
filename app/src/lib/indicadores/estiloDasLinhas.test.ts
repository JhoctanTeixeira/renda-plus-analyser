import { describe, expect, it } from 'vitest';
import { configPadrao, estiloDoIndicador, montarEstiloDoEditor } from './estiloDasLinhas';

const TODOS_PERIODOS = ['1D', '1S', '1M', '3M', '6M', 'YTD', '1A', '5A', 'MAX'];
const PADROES = [configPadrao('linha'), configPadrao('colunas')];

describe('estiloDoIndicador', () => {
  it('sem nada salvo, cada linha usa o padrão e todos os períodos aparecem', () => {
    const estilo = estiloDoIndicador('sma', {}, PADROES);
    expect(estilo.linhas).toEqual(PADROES);
    expect(estilo.periodos).toEqual(TODOS_PERIODOS);
  });

  it('aplica as escolhas salvas linha a linha', () => {
    const salvos = { sma: { linhas: [{ visivel: false, tipo: 'area' as const, estilo: 'tracejado' as const, espessura: 2 }] } };
    expect(estiloDoIndicador('sma', salvos, PADROES).linhas[0]).toEqual({ visivel: false, tipo: 'area', estilo: 'tracejado', espessura: 2 });
  });

  it('descarta valores inválidos e usa o padrão no lugar', () => {
    const salvos = { sma: { linhas: [{ tipo: 'cruz' as never, estilo: 'x' as never, espessura: 9, visivel: 'sim' as never }] } };
    expect(estiloDoIndicador('sma', salvos, PADROES).linhas[0]).toEqual(configPadrao('linha'));
  });

  it('mantém só os períodos que existem e volta a todos quando nenhum sobra', () => {
    expect(estiloDoIndicador('sma', { sma: { periodos: ['6M', 'XX'] } }, PADROES).periodos).toEqual(['6M']);
    expect(estiloDoIndicador('sma', { sma: { periodos: [] } }, PADROES).periodos).toEqual(TODOS_PERIODOS);
  });

  it('linha que falta na lista salva recebe o padrão', () => {
    const estilo = estiloDoIndicador('sma', { sma: { linhas: [{ espessura: 3 }] } }, PADROES);
    expect(estilo.linhas[0]).toEqual({ ...configPadrao('linha'), espessura: 3 });
    expect(estilo.linhas[1]).toEqual(configPadrao('colunas'));
  });

  it('o padrão pontilhado de uma linha é respeitado quando nada foi salvo', () => {
    const pontilhada = { ...configPadrao('linha'), estilo: 'pontilhado' as const };
    expect(estiloDoIndicador('bollinger', {}, [pontilhada]).linhas[0].estilo).toBe('pontilhado');
  });
});

describe('montarEstiloDoEditor', () => {
  it('entrega as linhas, os padrões, os tipos e as opções de período, e grava pelo callback', () => {
    let gravado: unknown = null;
    const editor = montarEstiloDoEditor('petroleo', {}, [configPadrao('linha')], ['linha', 'degraus'], (estilo) => {
      gravado = estilo;
    });
    expect(editor.tiposDisponiveis).toEqual(['linha', 'degraus']);
    expect(editor.opcoesPeriodos.map((opcao) => opcao.valor)).toEqual(TODOS_PERIODOS);
    editor.onSalvar({ linhas: editor.linhas, periodos: ['6M'] });
    expect(gravado).toEqual({ linhas: [configPadrao('linha')], periodos: ['6M'] });
  });
});
