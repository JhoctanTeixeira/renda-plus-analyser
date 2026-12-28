import { describe, expect, it } from 'vitest';
import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import type { PosicaoDaSerie, SerieCadeia } from '../mercado/opcoesCadeia';
import { faixaInicialDosStrikes, filtrarGrade, linhasDaGrade, ordenarGrade, posicaoDaOpcao } from './gradeOpcoes';

const S = 41.04;

const serie = (simbolo: string, lado: 'call' | 'put', strike: number, extra: Partial<SerieCadeia> = {}): SerieCadeia => ({
  simbolo,
  lado,
  strike,
  vencimento: '2027-02-19',
  estilo: 'E',
  ultimo: 1,
  dataHora: '2026-12-23',
  negocios: 10,
  volumeFinanceiro: 1000,
  ...extra,
});

const analise = (simbolo: string, volatilidadeImplicita: number | null): AnaliseDaSerie => ({
  simbolo,
  lado: 'put',
  strike: null,
  vencimento: '2027-02-19',
  volatilidadeImplicita,
  delta: -0.3,
  gama: 0.07,
  tetaAno: -3,
  vega: 4,
  motivoNulo: null,
});

describe('posicaoDaOpcao', () => {
  it('call com strike abaixo da cotação é ITM', () => {
    expect(posicaoDaOpcao('call', S, 39.94)).toBe('ITM');
  });
  it('put com strike abaixo da cotação é OTM', () => {
    expect(posicaoDaOpcao('put', S, 39.94)).toBe('OTM');
  });
  it('put com strike acima da cotação é ITM', () => {
    expect(posicaoDaOpcao('put', S, 42.5)).toBe('ITM');
  });
  it('strike a menos de 2% da cotação é ATM', () => {
    expect(posicaoDaOpcao('call', S, 40.44)).toBe('ATM');
  });
});

describe('linhasDaGrade', () => {
  it('junta cadeia e análise pelo ticker e calcula a distância ao strike', () => {
    const [linha] = linhasDaGrade([serie('PETRN439', 'put', 39.94)], [analise('PETRN439', 0.3)], S);
    expect(linha.ticker).toBe('PETRN439');
    expect(linha.vencimento).toBe('19/02/2027');
    expect(linha.tipo).toBe('PUT');
    expect(linha.volatilidade).toBe(0.3);
    expect(linha.distancia).toBeCloseTo(39.94 / 41.04 - 1, 10);
  });
  it('junta as posições em aberto pelo ticker', () => {
    const posicoes: PosicaoDaSerie[] = [{ simbolo: 'PETRN439', coberto: 30, descoberto: 70, travado: 5 }];
    const [linha] = linhasDaGrade([serie('PETRN439', 'put', 39.94)], [], S, posicoes);
    expect([linha.coberto, linha.descoberto, linha.travado]).toEqual([30, 70, 5]);
  });
  it('série sem análise deixa os campos de volatilidade e gregas vazios', () => {
    const [linha] = linhasDaGrade([serie('PETRN439', 'put', 39.94)], [], S);
    expect(linha.volatilidade).toBeNull();
    expect(linha.delta).toBeNull();
  });
});

describe('filtrarGrade', () => {
  const linhas = linhasDaGrade([serie('A', 'call', 39), serie('B', 'put', 40), serie('C', 'put', 45)], [], S);
  it('filtra por tipo', () => {
    expect(filtrarGrade(linhas, { tipo: 'PUT', strikeMin: null, strikeMax: null, estilo: 'todos', posicao: 'todas' }).map((l) => l.ticker)).toEqual([
      'B',
      'C',
    ]);
  });
  it('filtra por faixa de strike', () => {
    expect(filtrarGrade(linhas, { tipo: 'todas', strikeMin: 39.5, strikeMax: 41, estilo: 'todos', posicao: 'todas' }).map((l) => l.ticker)).toEqual([
      'B',
    ]);
  });
});

describe('ordenarGrade', () => {
  it('ordena por strike nos dois sentidos', () => {
    const linhas = linhasDaGrade([serie('A', 'call', 40), serie('B', 'put', 38)], [], S);
    expect(ordenarGrade(linhas, 'strike', 1).map((l) => l.ticker)).toEqual(['B', 'A']);
    expect(ordenarGrade(linhas, 'strike', -1).map((l) => l.ticker)).toEqual(['A', 'B']);
  });
  it('vazios vão para o fim', () => {
    const linhas = linhasDaGrade([serie('A', 'call', 40, { ultimo: null }), serie('B', 'put', 38, { ultimo: 2 })], [], S);
    expect(ordenarGrade(linhas, 'ultimo', 1).map((l) => l.ticker)).toEqual(['B', 'A']);
    expect(ordenarGrade(linhas, 'ultimo', -1).map((l) => l.ticker)).toEqual(['B', 'A']);
  });
});

describe('faixaInicialDosStrikes', () => {
  it('fica R$ 2,00 abaixo e acima do preço atual', () => {
    expect(faixaInicialDosStrikes(41.04, [35, 52])).toEqual([39.04, 43.04]);
  });
  it('não passa dos strikes do vencimento', () => {
    expect(faixaInicialDosStrikes(40, [39, 41])).toEqual([39, 41]);
  });
  it('sem preço, mostra a faixa inteira', () => {
    expect(faixaInicialDosStrikes(0, [35, 52])).toEqual([35, 52]);
  });
  it('preço fora dos strikes mostra a faixa inteira', () => {
    expect(faixaInicialDosStrikes(60, [35, 52])).toEqual([35, 52]);
  });
});

describe('filtrarGrade por estilo e posição', () => {
  const linhas = linhasDaGrade([serie('A', 'call', 39), serie('B', 'put', 40), serie('C', 'put', 45, { estilo: 'A' })], [], S);
  it('filtra pelo estilo (A ou E)', () => {
    expect(filtrarGrade(linhas, { tipo: 'todas', strikeMin: null, strikeMax: null, estilo: 'A', posicao: 'todas' }).map((l) => l.ticker)).toEqual([
      'C',
    ]);
  });
  it('filtra pela posição (ITM, ATM ou OTM)', () => {
    expect(filtrarGrade(linhas, { tipo: 'todas', strikeMin: null, strikeMax: null, estilo: 'todos', posicao: 'OTM' }).map((l) => l.ticker)).toEqual([
      'B',
    ]);
  });
});
