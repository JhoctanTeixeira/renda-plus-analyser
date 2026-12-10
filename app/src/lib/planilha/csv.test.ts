import { describe, expect, it } from 'vitest';
import { lerCsv } from './csv';

describe('lerCsv', () => {
  it('usa ponto e vírgula como separador quando o arquivo tem vírgulas decimais', () => {
    expect(lerCsv('Ticker;Strike\nPETRN40;37,98')).toEqual([['Ticker', 'Strike'], ['PETRN40', '37,98']]);
  });

  it('usa vírgula como separador quando não há ponto e vírgula', () => {
    expect(lerCsv('Ticker,Strike\nPETRN40,37.98')).toEqual([['Ticker', 'Strike'], ['PETRN40', '37.98']]);
  });

  it('mantém vírgulas dentro de campos entre aspas e aspas escapadas', () => {
    expect(lerCsv('a,"b, c",d')).toEqual([['a', 'b, c', 'd']]);
    expect(lerCsv('"x ""y"""')).toEqual([['x "y"']]);
  });

  it('ignora linhas vazias e aceita quebras de linha do Windows', () => {
    expect(lerCsv('a;b\r\n\r\nc;d\r\n')).toEqual([['a', 'b'], ['c', 'd']]);
  });
});
