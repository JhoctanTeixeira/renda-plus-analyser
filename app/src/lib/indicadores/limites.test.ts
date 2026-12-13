import { describe, expect, it } from 'vitest';
import { CATALOGO_INDICADORES, LIMITE_INDICADORES_LIGADOS, type DefinicaoIndicador } from './catalogo';
import { podeLigarIndicador } from './limites';

const sobreposto = (id: string): DefinicaoIndicador => ({
  id: id as DefinicaoIndicador['id'],
  nome: id,
  categoria: 'tendencia',
  local: 'sobreposto',
  parametros: {},
  cores: [],
});
const painel = (id: string): DefinicaoIndicador => ({
  id: id as DefinicaoIndicador['id'],
  nome: id,
  categoria: 'momento',
  local: 'painel',
  parametros: {},
  cores: [],
});

describe('podeLigarIndicador', () => {
  it('permite religar um indicador que já está ligado, mesmo no limite', () => {
    const ligados = [sobreposto('a'), sobreposto('b'), sobreposto('c'), sobreposto('d'), sobreposto('e')];
    expect(podeLigarIndicador(ligados, ligados[0])).toBe(true);
  });

  it('bloqueia quando já há o máximo de indicadores ligados', () => {
    const ligados = Array.from({ length: LIMITE_INDICADORES_LIGADOS }, (_, i) => sobreposto(`x${i}`));
    expect(podeLigarIndicador(ligados, sobreposto('novo'))).toBe(false);
  });

  it('bloqueia um terceiro painel, e aceita um indicador sobreposto no lugar', () => {
    const ligados = [painel('p1'), painel('p2')];
    expect(podeLigarIndicador(ligados, painel('p3'))).toBe(false);
    expect(podeLigarIndicador(ligados, sobreposto('s1'))).toBe(true);
  });

  it('o catálogo tem os indicadores migrados: Bollinger sobreposto e RSI em painel', () => {
    const bollinger = CATALOGO_INDICADORES.find((i) => i.id === 'bollinger');
    const rsi = CATALOGO_INDICADORES.find((i) => i.id === 'rsi');
    expect(bollinger?.local).toBe('sobreposto');
    expect(rsi?.local).toBe('painel');
  });
});
