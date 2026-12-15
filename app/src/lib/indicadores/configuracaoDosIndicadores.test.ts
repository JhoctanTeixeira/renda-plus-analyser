import { describe, expect, it } from 'vitest';
import {
  mesclarOcultos,
  mesclarParametrosSalvos,
  nomeDaLinhaIndicador,
  parametrosDoIndicador,
  resumoDosParametros,
} from './configuracaoDosIndicadores';
import { CATALOGO_INDICADORES } from './catalogo';

const definicao = (id: string) => CATALOGO_INDICADORES.find((item) => item.id === id)!;

describe('parametrosDoIndicador', () => {
  it('usa o padrão do catálogo quando nada foi salvo', () => {
    expect(parametrosDoIndicador('sma', {})).toEqual(definicao('sma').parametros);
  });

  it('aplica o valor salvo sem perder os demais parâmetros', () => {
    const parametros = parametrosDoIndicador('macd', { macd: { rapida: 8 } } as never);
    expect(parametros.rapida).toBe(8);
    expect(parametros.lenta).toBe(definicao('macd').parametros.lenta);
  });

  it('ignora valor inválido e período fracionado', () => {
    expect(parametrosDoIndicador('sma', { sma: { periodo: -3 } }).periodo).toBe(definicao('sma').parametros.periodo);
    expect(parametrosDoIndicador('sma', { sma: { periodo: 9.5 } }).periodo).toBe(definicao('sma').parametros.periodo);
  });
});

describe('mesclarParametrosSalvos', () => {
  it('descarta ids e chaves desconhecidos e valores inválidos', () => {
    const limpo = mesclarParametrosSalvos({
      sma: { periodo: 9, chaveEstranha: 4 },
      inexistente: { periodo: 3 },
      ema: { periodo: 'x' },
    });
    expect(limpo).toEqual({ sma: { periodo: 9 } });
  });

  it('aceita lixo sem quebrar', () => {
    expect(mesclarParametrosSalvos(null)).toEqual({});
    expect(mesclarParametrosSalvos('texto')).toEqual({});
  });
});

describe('resumoDosParametros e nomeDaLinhaIndicador', () => {
  it('mostra os valores na ordem do catálogo, com vírgula decimal', () => {
    expect(resumoDosParametros({ deslocamento: 0.85, sigma: 6 })).toBe('0,85 6');
    expect(resumoDosParametros({ curta: 9, longa: 21 })).toBe('9 21');
  });

  it('usa a saída quando o indicador tem uma só', () => {
    expect(nomeDaLinhaIndicador(definicao('sma'))).toBe('SMA');
  });
});

describe('mesclarOcultos', () => {
  it('mantém só ids de indicadores que existem', () => {
    expect(mesclarOcultos(['sma', 'nada', 3])).toEqual(['sma']);
    expect(mesclarOcultos('sma')).toEqual([]);
    expect(mesclarOcultos(['bandaUm', 'bollinger'])).toEqual(['bandaUm', 'bollinger']);
  });

  it('mantém o volume oculto, que não está no catálogo', () => {
    expect(mesclarOcultos(['volume', 'sma'])).toEqual(['volume', 'sma']);
  });

  it('mantém o petróleo oculto, que não está no catálogo', () => {
    expect(mesclarOcultos(['petroleo', 'sma'])).toEqual(['petroleo', 'sma']);
  });
});
