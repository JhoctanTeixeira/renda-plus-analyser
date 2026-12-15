import type { ISeriesApi } from 'lightweight-charts';
import { CATALOGO_INDICADORES, type CategoriaIndicador, type IdIndicador } from '../../../../lib/indicadores/catalogo';

export type VelaLegenda = { open: number; high: number; low: number; close: number; variacao?: number; variacaoPercentual?: number };

// sup e inf são da banda de 2 desvios; sup1 e inf1 da banda de 1 desvio (a média é a mesma)
import type { PontoLinhaWti } from '../../../../lib/petroleo/wti';

export type Legenda = {
  sup?: number;
  med?: number;
  inf?: number;
  sup1?: number;
  inf1?: number;
  vela?: VelaLegenda;
  volume?: number;
  volumeAlta?: boolean;
  petroleo?: PontoLinhaWti;
};

export type TipoGrafico = 'candles' | 'barras' | 'linha' | 'area' | 'baseline';

export type EscalaPreco = 'normal' | 'log' | 'percentual' | 'indexado';

export type SeriePreco = ISeriesApi<'Candlestick' | 'Bar' | 'Line' | 'Area' | 'Baseline'>;

// Camadas opcionais do gráfico, ligadas pelo menu de opções; começam desligadas para não poluir a tela.
// Os cinco indicadores já existentes mantêm a chave booleana que o navegador guardou; os demais ficam em `indicadores`.
export type CamadasGrafico = {
  bandas: boolean;
  bandaUm: boolean;
  faixa: boolean;
  faixa52: boolean;
  media50: boolean;
  rsi: boolean;
  macd: boolean;
  estocastico: boolean;
  atr: boolean;
  mediaVolume: boolean;
  vencimento: boolean;
  // Barras de volume na faixa de baixo do gráfico
  volume: boolean;
  // Petróleo WTI (EIA) em escala própria, como linha de comparação
  petroleo: boolean;
  // Ids do catálogo de indicadores ligados (exceto os que têm chave própria acima)
  indicadores: string[];
};

// As bandas de Bollinger (2 e 1 desvio) vêm ligadas; as demais começam desligadas
export const CAMADAS_PADRAO: CamadasGrafico = {
  bandas: true,
  bandaUm: true,
  faixa: false,
  faixa52: false,
  media50: false,
  rsi: false,
  macd: false,
  estocastico: false,
  atr: false,
  mediaVolume: false,
  vencimento: false,
  volume: true,
  petroleo: false,
  indicadores: [],
};

export const CHAVE_CAMADAS = 'renda-plus-camadas-grafico-v1';
// Preferências do volume escolhidas no editor (ex.: cor pela barra anterior)
export const CHAVE_VOLUME = 'renda-plus-volume-v1';

// Cores escolhidas no painel de período e desvios
export const CHAVE_CORES_DAS_LINHAS = 'renda-plus-cores-linhas-grafico-v1';

// Cor escolhida na legenda de cada linha de indicador (chave `id:indice`)
export const CHAVE_CORES_DOS_INDICADORES = 'renda-plus-cores-indicadores-v1';
export const CHAVE_PARAMETROS_DOS_INDICADORES = 'renda-plus-parametros-indicadores-v1';
export const CHAVE_INDICADORES_OCULTOS = 'renda-plus-indicadores-ocultos-v1';

// Título de cada categoria no seletor de indicadores
export const ROTULOS_CATEGORIAS: Record<CategoriaIndicador, string> = {
  medias: 'Médias',
  tendencia: 'Tendência',
  momento: 'Momento',
  volatilidade: 'Volatilidade',
  volume: 'Volume',
  estatistica: 'Estatística',
};

// Indicadores que já tinham chave booleana salva no navegador
const CAMADA_LEGADA: Partial<Record<IdIndicador, keyof CamadasGrafico>> = {
  bollinger: 'bandas',
  rsi: 'rsi',
  macd: 'macd',
  estocastico: 'estocastico',
  atr: 'atr',
  mediaVolume: 'mediaVolume',
};

// Diz se um indicador do catálogo está ligado nas camadas salvas
export const indicadorLigado = (camadas: CamadasGrafico, id: IdIndicador): boolean => {
  const chave = CAMADA_LEGADA[id];
  return chave ? camadas[chave] === true : camadas.indicadores.includes(id);
};

// Ids de todos os indicadores ligados, na ordem do catálogo
export const idsIndicadoresLigados = (camadas: CamadasGrafico): IdIndicador[] =>
  CATALOGO_INDICADORES.filter((indicador) => indicadorLigado(camadas, indicador.id)).map((indicador) => indicador.id);

// Ids dos indicadores que o hook de indicadores desenha: o Bollinger tem desenho próprio, então fica de fora
export const idsDesenhadosNoGrafico = (camadas: CamadasGrafico): IdIndicador[] => idsIndicadoresLigados(camadas).filter((id) => id !== 'bollinger');

// Chave da camada a alterar quando um indicador é ligado ou desligado
export const chaveDaCamada = (id: IdIndicador): keyof CamadasGrafico | undefined => CAMADA_LEGADA[id];
