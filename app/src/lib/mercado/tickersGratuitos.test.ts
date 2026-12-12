import { describe, expect, it } from 'vitest';
import { adicionarTicker, interpretarTickerDigitado, removerTicker } from './tickersGratuitos';

describe('interpretarTickerDigitado', () => {
  it('aceita um gratuito digitado em minúsculas e com espaços', () => {
    expect(interpretarTickerDigitado('  vale3 ')).toEqual({ ok: true, ticker: 'VALE3' });
  });

  it('não aceita campo vazio', () => {
    expect(interpretarTickerDigitado('   ')).toEqual({ ok: false, motivo: 'vazio' });
  });

  it('recusa um ticker que exige token', () => {
    expect(interpretarTickerDigitado('BBAS3')).toEqual({ ok: false, motivo: 'sem_token' });
  });
});

describe('adicionarTicker', () => {
  it('acrescenta um gratuito no fim da lista', () => {
    expect(adicionarTicker(['PETR4'], 'VALE3')).toEqual(['PETR4', 'VALE3']);
  });

  it('não repete um ticker que já está na lista', () => {
    expect(adicionarTicker(['PETR4'], 'PETR4')).toEqual(['PETR4']);
  });

  it('ignora tickers que exigem token', () => {
    expect(adicionarTicker(['PETR4'], 'BBAS3')).toEqual(['PETR4']);
  });
});

describe('removerTicker', () => {
  it('tira o ticker indicado e mantém os outros na ordem', () => {
    expect(removerTicker(['PETR4', 'VALE3', 'ITUB4'], 'VALE3')).toEqual(['PETR4', 'ITUB4']);
  });

  it('mantém pelo menos um ticker na lista', () => {
    expect(removerTicker(['PETR4'], 'PETR4')).toEqual(['PETR4']);
  });
});
