// Cor escolhida para cada linha de cada indicador. A chave é `id:indice`, onde indice é a posição da linha em `saidas`
import { ehCorValida } from '../graficos/cores';
export type CoresDosIndicadores = Record<string, string>;

export const chaveDaCorDaLinha = (id: string, indice: number): string => `${id}:${indice}`;

// Junta o que foi salvo no navegador, descartando o que não é cor hexadecimal válida
export const mesclarCoresDosIndicadores = (salvas: unknown): CoresDosIndicadores => {
  if (typeof salvas !== 'object' || salvas === null) return {};
  return Object.fromEntries(
    Object.entries(salvas).filter((entrada): entrada is [string, string] => ehCorValida(entrada[1])),
  );
};

// Cor escolhida pelo usuário para a linha; sem escolha, a cor padrão dela
export const corDaLinhaDoIndicador = (id: string, indice: number, coresSalvas: CoresDosIndicadores, padrao: string): string =>
  coresSalvas[chaveDaCorDaLinha(id, indice)] ?? padrao;
