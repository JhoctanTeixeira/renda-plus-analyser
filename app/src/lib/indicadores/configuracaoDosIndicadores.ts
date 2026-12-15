import { CATALOGO_INDICADORES, type DefinicaoIndicador, type ParametrosIndicador } from './catalogo';

// Parâmetros escolhidos pelo usuário, por id do indicador; o que falta vem do catálogo
export type ParametrosSalvos = Record<string, ParametrosIndicador>;

// Nome de cada parâmetro na tela; a chave técnica aparece quando não há nome cadastrado
const ROTULOS_DOS_PARAMETROS: Record<string, string> = {
  periodo: 'Período',
  desvios: 'Desvios',
  deslocamento: 'Deslocamento',
  sigma: 'Sigma',
  fatorVolume: 'Fator de volume',
  curta: 'Média curta',
  longa: 'Média longa',
  limiteRapido: 'Limite rápido',
  limiteLento: 'Limite lento',
  alta: 'Máxima (alta)',
  baixa: 'Mínima (baixa)',
  base: 'Linha base',
  conversao: 'Linha de conversão',
  spanB: 'Span B',
  passo: 'Passo',
  maximo: 'Máximo',
  multiplicador: 'Multiplicador',
  rapida: 'Média rápida',
  lenta: 'Média lenta',
  sinal: 'Sinal',
  periodoK: 'Período do %K',
  suavizacaoK: 'Suavização do %K',
  periodoD: 'Período do %D',
  largura: 'Largura',
  atr: 'Período do ATR',
  ema: 'Média (EMA)',
  stop: 'Stop',
};

export const rotuloDoParametro = (chave: string): string => ROTULOS_DOS_PARAMETROS[chave] ?? chave;

const definicaoDe = (id: string): DefinicaoIndicador | undefined => CATALOGO_INDICADORES.find((definicao) => definicao.id === id);

// Um valor é aceito quando é número finito, positivo e inteiro se o padrão também for inteiro (período, por exemplo)
const valorValido = (valor: unknown, padrao: number): valor is number =>
  typeof valor === 'number' && Number.isFinite(valor) && valor > 0 && (!Number.isInteger(padrao) || Number.isInteger(valor));

// Parâmetros de um indicador: o valor salvo quando é válido, senão o padrão do catálogo
export const parametrosDoIndicador = (id: string, salvos: ParametrosSalvos): ParametrosIndicador => {
  const padrao = definicaoDe(id)?.parametros ?? {};
  const escolhidos = salvos[id] ?? {};
  return Object.fromEntries(
    Object.entries(padrao).map(([chave, valorPadrao]) => [chave, valorValido(escolhidos[chave], valorPadrao) ? escolhidos[chave] : valorPadrao]),
  );
};

// Lê o que estava guardado no navegador e descarta ids desconhecidos, chaves desconhecidas e valores inválidos
export const mesclarParametrosSalvos = (guardado: unknown): ParametrosSalvos => {
  if (typeof guardado !== 'object' || guardado === null) return {};
  return Object.fromEntries(
    Object.entries(guardado as Record<string, unknown>)
      .filter(([id]) => definicaoDe(id) !== undefined)
      .map(([id, parametros]) => {
        const padrao = definicaoDe(id)?.parametros ?? {};
        const validos = Object.entries(padrao)
          .filter(([chave, valorPadrao]) => valorValido((parametros as Record<string, unknown>)?.[chave], valorPadrao))
          .map(([chave]) => [chave, (parametros as Record<string, number>)[chave]]);
        return [id, Object.fromEntries(validos)];
      })
      .filter(([, parametros]) => Object.keys(parametros as object).length > 0),
  );
};

// Parâmetros em texto da legenda, separados por espaço, como "9 21" ou "12 26 9" (decimal com vírgula)
export const resumoDosParametros = (parametros: ParametrosIndicador): string =>
  Object.values(parametros)
    .map((valor) => String(valor).replace('.', ','))
    .join(' ');

// Nome curto da linha de um indicador na legenda: a saída, se ele tem uma só; senão o nome sem o texto entre parênteses
export const nomeDaLinhaIndicador = (definicao: DefinicaoIndicador): string =>
  definicao.saidas.length === 1 ? definicao.saidas[0].nome : definicao.nome.replace(/\s*\(.*\)$/, '');

// Id da banda de 1 desvio quando oculta: não é indicador do catálogo, mas pode ficar oculta como as demais linhas
export const ID_BANDA_UM = 'bandaUm';
// Id da linha de volume quando oculta: também não é indicador do catálogo
export const ID_VOLUME = 'volume';
const ID_PETROLEO = 'petroleo';
const LINHAS_OCULTAVEIS_SEM_CATALOGO = [ID_BANDA_UM, ID_VOLUME, ID_PETROLEO];

// Ids dos indicadores ocultos (ligados, mas sem desenho no gráfico); ids desconhecidos são descartados
export const mesclarOcultos = (guardado: unknown): string[] =>
  Array.isArray(guardado)
    ? guardado.filter((id): id is string => typeof id === 'string' && (definicaoDe(id) !== undefined || LINHAS_OCULTAVEIS_SEM_CATALOGO.includes(id)))
    : [];
