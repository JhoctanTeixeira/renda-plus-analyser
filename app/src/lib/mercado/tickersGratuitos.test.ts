import { describe, expect, it } from 'vitest';
import { adicionarTicker, removerTicker, tickersParaAdicionar } from './tickersGratuitos';

describe('tickersParaAdicionar', () => {
  it('oferece só os gratuitos que ainda não estão na lista', () => {
    expect(tickersParaAdicionar(['PETR4'])).toEqual(['MGLU3', 'VALE3', 'ITUB4']);
  });

  it('fica vazio quando todos os gratuitos já estão na lista', () => {
    expect(tickersParaAdicionar(['PETR4', 'MGLU3', 'VALE3', 'ITUB4'])).toEqual([]);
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
