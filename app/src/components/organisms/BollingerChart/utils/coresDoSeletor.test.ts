import { describe, expect, it } from 'vitest';
import { CORES_DAS_LINHAS_PADRAO } from '../../../../lib/graficos/coresDasLinhas';
import { montarCoresDoSeletor } from './coresDoSeletor';

const semAlteracao = () => undefined;

describe('montarCoresDoSeletor', () => {
  it('usa as cores do painel para o Bollinger de 2 desvios e a média', () => {
    const cores = montarCoresDoSeletor(CORES_DAS_LINHAS_PADRAO, {}, semAlteracao, semAlteracao);
    expect(cores.bollinger.map((item) => item.cor)).toEqual([CORES_DAS_LINHAS_PADRAO.bandaDoisDesvios, CORES_DAS_LINHAS_PADRAO.media]);
  });

  it('usa a cor do RSI do painel como padrão e a cor escolhida quando existe', () => {
    const padrao = montarCoresDoSeletor(CORES_DAS_LINHAS_PADRAO, {}, semAlteracao, semAlteracao);
    expect(padrao.rsi[0].cor).toBe(CORES_DAS_LINHAS_PADRAO.rsi);
    const escolhida = montarCoresDoSeletor(CORES_DAS_LINHAS_PADRAO, { 'rsi:0': '#123456' }, semAlteracao, semAlteracao);
    expect(escolhida.rsi[0].cor).toBe('#123456');
  });

  it('dá uma cor por linha do indicador, com o padrão do catálogo', () => {
    const cores = montarCoresDoSeletor(CORES_DAS_LINHAS_PADRAO, {}, semAlteracao, semAlteracao);
    expect(cores.sma).toHaveLength(1);
    expect(cores.sma[0].cor).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('guarda a cor padrão de cada linha, para o editor restaurar', () => {
    const cores = montarCoresDoSeletor({ ...CORES_DAS_LINHAS_PADRAO, media: '#000000' }, { 'rsi:0': '#123456' }, semAlteracao, semAlteracao);
    expect(cores.bollinger[1].padrao).toBe(CORES_DAS_LINHAS_PADRAO.media);
    expect(cores.rsi[0].padrao).toBe(CORES_DAS_LINHAS_PADRAO.rsi);
  });

  it('chama o callback da linha com o id e a posição dela', () => {
    const chamadas: [string, number, string][] = [];
    const cores = montarCoresDoSeletor(CORES_DAS_LINHAS_PADRAO, {}, semAlteracao, (id, indice, cor) => chamadas.push([id, indice, cor]));
    cores.ema[0].onMudar('#abcdef');
    expect(chamadas).toEqual([['ema', 0, '#abcdef']]);
  });
});
