import { describe, expect, it } from 'vitest';
import { chaveDaCorDaLinha, corDaLinhaDoIndicador, mesclarCoresDosIndicadores } from './coresDosIndicadores';

describe('cores das linhas dos indicadores', () => {
  it('monta a chave com o id do indicador e a posição da linha', () => {
    expect(chaveDaCorDaLinha('sma', 0)).toBe('sma:0');
  });

  it('mantém só as cores hexadecimais válidas salvas no navegador', () => {
    expect(mesclarCoresDosIndicadores({ 'sma:0': '#0072B2', 'rsi:0': 'vermelho', 'ema:1': 12 })).toEqual({ 'sma:0': '#0072B2' });
  });

  it('ignora dados que não são um objeto', () => {
    expect(mesclarCoresDosIndicadores(null)).toEqual({});
    expect(mesclarCoresDosIndicadores('#0072B2')).toEqual({});
  });

  it('usa a cor escolhida quando existe e a padrão quando não existe', () => {
    const salvas = { 'sma:0': '#B24700' };
    expect(corDaLinhaDoIndicador('sma', 0, salvas, '#0072B2')).toBe('#B24700');
    expect(corDaLinhaDoIndicador('sma', 1, salvas, '#0072B2')).toBe('#0072B2');
  });
});
