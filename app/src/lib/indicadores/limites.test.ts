import { describe, expect, it } from 'vitest';
import { CATALOGO_INDICADORES, LIMITE_INDICADORES_LIGADOS, type DefinicaoIndicador } from './catalogo';
import { idsBloqueados, podeLigarIndicador } from './limites';

const definicao = (id: string, local: DefinicaoIndicador['local']): DefinicaoIndicador => ({
  id,
  nome: id,
  categoria: 'tendencia',
  local,
  parametros: {},
  entrada: 'preco',
  saidas: [{ nome: id }],
  cores: [],
});
const sobreposto = (id: string) => definicao(id, 'sobreposto');
const painel = (id: string) => definicao(id, 'painel');

describe('podeLigarIndicador', () => {
  it('permite religar um indicador que já está ligado, mesmo no limite', () => {
    const ligados = ['a', 'b', 'c', 'd', 'e'].map(sobreposto);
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
    expect(CATALOGO_INDICADORES.find((i) => i.id === 'bollinger')?.local).toBe('sobreposto');
    expect(CATALOGO_INDICADORES.find((i) => i.id === 'rsi')?.local).toBe('painel');
  });
});

describe('idsBloqueados', () => {
  it('sem indicadores ligados, nada está bloqueado', () => {
    expect(idsBloqueados([]).size).toBe(0);
  });

  it('com cinco ligados, todos os demais ficam bloqueados', () => {
    const ligados = CATALOGO_INDICADORES.slice(0, LIMITE_INDICADORES_LIGADOS).map((i) => i.id);
    const bloqueados = idsBloqueados(ligados);
    expect(bloqueados.size).toBe(CATALOGO_INDICADORES.length - LIMITE_INDICADORES_LIGADOS);
    ligados.forEach((id) => expect(bloqueados.has(id)).toBe(false));
  });
});
