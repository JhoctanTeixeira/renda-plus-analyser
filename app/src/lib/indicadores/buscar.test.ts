import { describe, expect, it } from 'vitest';
import { CATALOGO_INDICADORES, type DefinicaoIndicador } from './catalogo';
import { agruparPorCategoria, filtrarIndicadores } from './buscar';

const definicao = (id: string, nome: string, categoria: DefinicaoIndicador['categoria']): DefinicaoIndicador => ({
  id,
  nome,
  categoria,
  local: 'sobreposto',
  parametros: {},
  entrada: 'preco',
  saidas: [{ nome }],
  cores: [],
});

describe('filtrarIndicadores', () => {
  const lista = [definicao('a', 'Média móvel simples', 'medias'), definicao('b', 'Índice de Força Relativa', 'momento')];

  it('termo vazio devolve todos', () => {
    expect(filtrarIndicadores('  ', lista)).toEqual(lista);
  });

  it('ignora acento e maiúsculas', () => {
    expect(filtrarIndicadores('FORCA', lista).map((d) => d.id)).toEqual(['b']);
    expect(filtrarIndicadores('indice', lista).map((d) => d.id)).toEqual(['b']);
  });

  it('busca pelo catálogo real e acha o MACD', () => {
    expect(filtrarIndicadores('macd').length).toBeGreaterThan(0);
    expect(filtrarIndicadores('termo-que-nao-existe-xyz')).toEqual([]);
  });
});

describe('agruparPorCategoria', () => {
  it('segue a ordem dada e não mostra categorias vazias', () => {
    const lista = [definicao('a', 'A', 'momento'), definicao('b', 'B', 'medias')];
    const grupos = agruparPorCategoria(lista, ['medias', 'tendencia', 'momento']);
    expect(grupos.map((g) => g.categoria)).toEqual(['medias', 'momento']);
  });

  it('cobre todo o catálogo, sem repetir nem perder indicador', () => {
    const grupos = agruparPorCategoria(CATALOGO_INDICADORES, ['medias', 'tendencia', 'momento', 'volatilidade', 'volume', 'estatistica']);
    expect(grupos.reduce((total, g) => total + g.itens.length, 0)).toBe(CATALOGO_INDICADORES.length);
  });
});
