import { CATALOGO_INDICADORES, LIMITE_INDICADORES_LIGADOS, LIMITE_PAINEIS, type DefinicaoIndicador } from './catalogo';

// Diz se um indicador pode ser ligado, dados os que já estão ligados
export const podeLigarIndicador = (ligados: DefinicaoIndicador[], novo: DefinicaoIndicador): boolean => {
  if (ligados.some((indicador) => indicador.id === novo.id)) return true;
  if (ligados.length >= LIMITE_INDICADORES_LIGADOS) return false;
  if (novo.local === 'painel') {
    const paineisLigados = ligados.filter((indicador) => indicador.local === 'painel').length;
    return paineisLigados < LIMITE_PAINEIS;
  }
  return true;
};

// Ids dos indicadores que não podem ser ligados agora, dada a lista de ids já ligados
export const idsBloqueados = (ligadosIds: string[]): Set<string> => {
  const ligados = CATALOGO_INDICADORES.filter((indicador) => ligadosIds.includes(indicador.id));
  return new Set(
    CATALOGO_INDICADORES.filter((indicador) => !ligadosIds.includes(indicador.id) && !podeLigarIndicador(ligados, indicador)).map(
      (indicador) => indicador.id,
    ),
  );
};
