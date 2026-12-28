import { describe, expect, it } from 'vitest';
import { strikesParaEscolha } from './strikes';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';

const opcao = (strike: number, tipo: 'put' | 'call', mes: number): OpcaoImportada => ({
  ticker: 'PETRN' + strike,
  tipo,
  mes,
  strike,
  situacao: null,
  premio: 1,
  volImplicita: null,
  negocios: null,
  precoAcao: 40,
  dataUltimoNegocio: null,
});

describe('strikesParaEscolha', () => {
  const LISTA = [30, 31, 32];

  it('mostra só os strikes importados com o mesmo tipo e vencimento', () => {
    const opcoes = [opcao(32, 'put', 2), opcao(30, 'put', 2), opcao(31, 'call', 2), opcao(33, 'put', 3)];
    expect(strikesParaEscolha(LISTA, opcoes, 'put', '19/02/2027')).toEqual([30, 32]);
  });

  it('usa a lista da série quando nenhuma opção importada combina', () => {
    expect(strikesParaEscolha(LISTA, [opcao(33, 'put', 3)], 'put', '19/02/2027')).toBe(LISTA);
    expect(strikesParaEscolha(LISTA, [], 'call', '19/02/2027')).toBe(LISTA);
  });
});
