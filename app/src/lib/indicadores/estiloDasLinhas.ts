import { PERIODOS } from '../graficos/periodos';

// Estilo de cada linha de um indicador: se aparece, o tipo de desenho, o traço e a espessura; e em quais períodos o indicador aparece
export type TipoDeLinha = 'linha' | 'degraus' | 'area' | 'colunas' | 'circulos';
export type EstiloDoTraco = 'solido' | 'tracejado' | 'pontilhado';
export type ConfigDaLinha = { visivel: boolean; tipo: TipoDeLinha; estilo: EstiloDoTraco; espessura: number };
export type EstiloDoIndicador = { linhas: ConfigDaLinha[]; periodos: string[] };
// Como é gravado no navegador: qualquer campo pode faltar, e o que falta vem do padrão
export type EstilosSalvos = Record<string, { linhas?: Partial<ConfigDaLinha>[]; periodos?: string[] }>;
// O que o editor de estilo recebe: as linhas atuais, os padrões, os tipos que a linha aceita e como gravar
export type EstiloDoEditor = {
  linhas: ConfigDaLinha[];
  padrao: ConfigDaLinha[];
  tiposDisponiveis: TipoDeLinha[];
  periodos: string[];
  opcoesPeriodos: { valor: string; label: string }[];
  onSalvar: (estilo: EstiloDoIndicador) => void;
};

// Chave do navegador com o estilo escolhido em cada indicador
export const CHAVE_ESTILOS_INDICADORES = 'renda-plus-estilo-indicadores-v1';

export const TODOS_OS_TIPOS: TipoDeLinha[] = ['linha', 'degraus', 'area', 'colunas', 'circulos'];

export const TIPOS_DE_LINHA: { valor: TipoDeLinha; label: string }[] = [
  { valor: 'linha', label: 'Linha' },
  { valor: 'degraus', label: 'Step line' },
  { valor: 'area', label: 'Área' },
  { valor: 'colunas', label: 'Colunas' },
  { valor: 'circulos', label: 'Círculos' },
];

export const ESTILOS_DO_TRACO: { valor: EstiloDoTraco; label: string }[] = [
  { valor: 'solido', label: 'Sólido' },
  { valor: 'tracejado', label: 'Tracejado' },
  { valor: 'pontilhado', label: 'Pontilhado' },
];

export const ESPESSURAS: { valor: string; label: string }[] = [
  { valor: '1', label: '1 px' },
  { valor: '2', label: '2 px' },
  { valor: '3', label: '3 px' },
];

const PERIODOS_VALORES = PERIODOS.map((periodo) => periodo.valor);
const OPCOES_DE_PERIODO = PERIODOS.map(({ valor, label }) => ({ valor, label }));

// Linha padrão: aparece, desenhada como linha contínua de 1 px; o tipo padrão depende do indicador
export const configPadrao = (tipo: TipoDeLinha): ConfigDaLinha => ({ visivel: true, tipo, estilo: 'solido', espessura: 1 });

// Tipo padrão de cada linha do catálogo: histograma vira colunas, o resto é linha
export const tiposPadraoDoIndicador = (saidas: { tipo?: 'linha' | 'histograma' }[]): TipoDeLinha[] =>
  saidas.map((saida) => (saida.tipo === 'histograma' ? 'colunas' : 'linha'));

const tipoValido = (valor: unknown): valor is TipoDeLinha => TODOS_OS_TIPOS.includes(valor as TipoDeLinha);
const estiloValido = (valor: unknown): valor is EstiloDoTraco => ESTILOS_DO_TRACO.some((estilo) => estilo.valor === valor);
const espessuraValida = (valor: unknown): valor is number => valor === 1 || valor === 2 || valor === 3;

// Junta a linha salva ao padrão, descartando valores inválidos
const linhaDe = (salva: Partial<ConfigDaLinha> | undefined, padrao: ConfigDaLinha): ConfigDaLinha => ({
  visivel: typeof salva?.visivel === 'boolean' ? salva.visivel : padrao.visivel,
  tipo: tipoValido(salva?.tipo) ? salva.tipo : padrao.tipo,
  estilo: estiloValido(salva?.estilo) ? salva.estilo : padrao.estilo,
  espessura: espessuraValida(salva?.espessura) ? salva.espessura : padrao.espessura,
});

// Estilo de um indicador: uma config por linha, a partir dos padrões, e os períodos em que aparece (todos, sem escolha salva)
export const estiloDoIndicador = (id: string, salvos: EstilosSalvos, padroes: ConfigDaLinha[]): EstiloDoIndicador => {
  const salvo = salvos[id];
  const periodosSalvos = salvo?.periodos?.filter((periodo) => PERIODOS_VALORES.includes(periodo));
  return {
    linhas: padroes.map((padrao, indice) => linhaDe(salvo?.linhas?.[indice], padrao)),
    periodos: periodosSalvos && periodosSalvos.length > 0 ? periodosSalvos : PERIODOS_VALORES,
  };
};

// Estilo pronto para o editor: o que está salvo, os padrões e o que gravar com Ok
export const montarEstiloDoEditor = (
  id: string,
  salvos: EstilosSalvos,
  padroes: ConfigDaLinha[],
  tiposDisponiveis: TipoDeLinha[],
  onSalvar: (estilo: EstiloDoIndicador) => void,
): EstiloDoEditor => {
  const atual = estiloDoIndicador(id, salvos, padroes);
  return { linhas: atual.linhas, padrao: padroes, tiposDisponiveis, periodos: atual.periodos, opcoesPeriodos: OPCOES_DE_PERIODO, onSalvar };
};
