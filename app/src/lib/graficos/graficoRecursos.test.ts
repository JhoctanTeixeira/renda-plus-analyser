import { describe, expect, it } from 'vitest';
import {
  dataDoGrafico,
  marcadoresDeOperacoes,
  niveisDaFaixa,
  niveisDaCompra,
  niveisDaFaixa52Semanas,
  niveisDaOpcao,
  rotuloDaOpcao,
  rotuloDoEixo,
  rotuloDoVencimento,
  rotuloNoEixoVisivel,
} from './graficoRecursos';

// 2025-07-03 00:00 UTC e 2025-07-04 00:00 UTC em segundos
const DIA_1 = Date.UTC(2025, 6, 3) / 1000;
const DIA_2 = Date.UTC(2025, 6, 4) / 1000;

describe('rotuloDaOpcao', () => {
  it('põe o prêmio ao lado do código, sem código fica vazio', () => {
    expect(rotuloDaOpcao('PETRN389', '1,20')).toBe('PETRN389 (R$ 1,20)');
    expect(rotuloDaOpcao('PETRN389', '')).toBe('PETRN389');
    expect(rotuloDaOpcao('', '1,20')).toBe('');
  });
});

describe('niveisDaCompra', () => {
  it('o strike da compra vira uma linha sólida com o nome dela', () => {
    expect(niveisDaCompra(36.73, '', '#123456')).toEqual([
      { preco: 36.73, label: 'Strike da compra', titulo: 'Strike da compra', cor: '#123456', estilo: 'solid' },
    ]);
  });

  it('sem strike da compra (zero ou vazio), não há linha', () => {
    expect(niveisDaCompra(0)).toEqual([]);
    expect(niveisDaCompra(Number.NaN)).toEqual([]);
  });
});

describe('rotuloDoVencimento', () => {
  it('mostra só o código da opção, sem código fica Vencimento', () => {
    expect(rotuloDoVencimento('ABEV3')).toBe('ABEV3');
    expect(rotuloDoVencimento('')).toBe('Vencimento');
  });
});

describe('niveisDaOpcao', () => {
  it('usa as cores de strike e equilíbrio escolhidas', () => {
    const niveis = niveisDaOpcao(37.48, 1.2, '', { strike: '#111111', equilibrio: '#222222' });
    expect(niveis.map((n) => n.cor)).toEqual(['#111111', '#222222']);
  });

  it('mostra o código da opção no título do strike e do equilíbrio', () => {
    expect(niveisDaOpcao(37.48, 1.2, 'ABEV3').map((n) => n.titulo)).toEqual(['ABEV3 · Strike', 'ABEV3 · Equilíbrio']);
  });

  it('sem ticker, o título é só o nome do nível', () => {
    expect(niveisDaOpcao(37.48, 1.2).map((n) => n.titulo)).toEqual(['Strike', 'Equilíbrio']);
  });

  it('mostra strike e equilíbrio (strike menos prêmio)', () => {
    const niveis = niveisDaOpcao(37.48, 1.2);
    expect(niveis.map((n) => [n.label, Number(n.preco.toFixed(2))])).toEqual([
      ['Strike', 37.48],
      ['Equilíbrio', 36.28],
    ]);
  });

  it('sem prêmio, mostra só o strike', () => {
    expect(niveisDaOpcao(37.48, 0).map((n) => n.label)).toEqual(['Strike']);
  });

  it('sem strike, não mostra níveis', () => {
    expect(niveisDaOpcao(0, 1.2)).toEqual([]);
  });
});

describe('marcadoresDeOperacoes', () => {
  const candles = [{ time: DIA_1 }, { time: DIA_2 }];

  it('marca operações da mesma empresa nos dias do gráfico', () => {
    const ops = [{ data: '2025-07-03', ativo: 'PETRS343', strike: '29.98', tipo: 'PUT' }];
    expect(marcadoresDeOperacoes(ops, candles, 'PETR4')).toEqual([{ time: DIA_1, texto: 'PUT 29,98' }]);
  });

  it('ignora operações de outra empresa e dias fora do gráfico', () => {
    const ops = [
      { data: '2025-07-03', ativo: 'VALES343', strike: '50', tipo: 'PUT' },
      { data: '2024-01-01', ativo: 'PETRS343', strike: '30', tipo: 'PUT' },
    ];
    expect(marcadoresDeOperacoes(ops, candles, 'PETR4')).toEqual([]);
  });

  it('uma marcação por operação, inclusive no mesmo dia', () => {
    const ops = [
      { data: '2025-07-03', ativo: 'PETRS343', strike: '29,98', tipo: 'PUT' },
      { data: '2025-07-03', ativo: 'PETRU343', strike: '30.82', tipo: 'PUT' },
    ];
    expect(marcadoresDeOperacoes(ops, candles, 'PETR4')).toEqual([
      { time: DIA_1, texto: 'PUT 29,98' },
      { time: DIA_1, texto: 'PUT 30,82' },
    ]);
  });
});

describe('dataDoGrafico', () => {
  it('formata instantes e datas de negócio no padrão brasileiro', () => {
    expect(dataDoGrafico(DIA_1)).toBe('03/07/25');
    expect(dataDoGrafico({ year: 2025, month: 7, day: 3 })).toBe('03/07/25');
  });
});

describe('niveisDaFaixa', () => {
  it('monta as duas linhas da faixa, acima e abaixo do preço', () => {
    const [superior, inferior] = niveisDaFaixa(40, 0.3, 60);
    expect(superior.preco).toBeGreaterThan(40);
    expect(inferior.preco).toBeLessThan(40);
    expect(superior.estilo).toBe('dashed');
  });

  it('sem preço, volatilidade ou dias, não há faixa', () => {
    expect(niveisDaFaixa(0, 0.3, 60)).toEqual([]);
    expect(niveisDaFaixa(40, 0, 60)).toEqual([]);
    expect(niveisDaFaixa(40, 0.3, 0)).toEqual([]);
  });
});

describe('rotuloNoEixoVisivel', () => {
  const strike = { preco: 37.48, label: 'Strike', cor: '#000', estilo: 'solid' as const };
  const equilibrio = { preco: 36.28, label: 'Equilíbrio', cor: '#000', estilo: 'dashed' as const };
  const faixa = { preco: 44, label: 'Faixa até vencimento', cor: '#000', estilo: 'dashed' as const };

  it('fora da tela cheia, todos os níveis mostram o rótulo no eixo', () => {
    expect([strike, equilibrio, faixa].every((n) => rotuloNoEixoVisivel(n, false))).toBe(true);
  });

  it('em tela cheia, strike e equilíbrio mostram o rótulo; a faixa esperada não', () => {
    expect(rotuloNoEixoVisivel(strike, true)).toBe(true);
    expect(rotuloNoEixoVisivel(equilibrio, true)).toBe(true);
    expect(rotuloNoEixoVisivel(faixa, true)).toBe(false);
  });
});

describe('niveisDaFaixa52Semanas', () => {
  it('cria a mínima e a máxima de 52 semanas', () => {
    const niveis = niveisDaFaixa52Semanas(29.53, 59.79);
    expect(niveis.map((n) => [n.label, n.preco])).toEqual([
      ['Mínima 52 semanas', 29.53],
      ['Máxima 52 semanas', 59.79],
    ]);
  });

  it('sem valor válido, não cria linha', () => {
    expect(niveisDaFaixa52Semanas(null, null)).toEqual([]);
    expect(niveisDaFaixa52Semanas(0, 59.79).map((n) => n.label)).toEqual(['Máxima 52 semanas']);
  });
});

describe('rotuloDoEixo', () => {
  const dia = Date.UTC(2027, 1, 19) / 1000;
  it('mostra o ticker antes da data só no dia do vencimento', () => {
    expect(rotuloDoEixo(dia, false, { time: dia, ticker: 'PETR4' })).toBe('PETR4 19/02/27');
    expect(rotuloDoEixo(dia - 86400, false, { time: dia, ticker: 'PETR4' })).toBe('18/02/27');
  });
  it('sem vencimento, mostra só a data', () => {
    expect(rotuloDoEixo(dia, false, null)).toBe('19/02/27');
  });
  it('sem código da opção, mostra só a data', () => {
    expect(rotuloDoEixo(dia, false, { time: dia, ticker: '' })).toBe('19/02/27');
  });
});
