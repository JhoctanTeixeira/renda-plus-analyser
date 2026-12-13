import type { ISeriesApi } from 'lightweight-charts';

export type VelaLegenda = { open: number; high: number; low: number; close: number; variacao?: number; variacaoPercentual?: number };

export type Legenda = { sup?: number; med?: number; inf?: number; vela?: VelaLegenda };

export type TipoGrafico = 'candles' | 'barras' | 'linha' | 'area' | 'baseline';

export type EscalaPreco = 'normal' | 'log' | 'percentual' | 'indexado';

export type SeriePreco = ISeriesApi<'Candlestick' | 'Bar' | 'Line' | 'Area' | 'Baseline'>;

// Camadas opcionais do gráfico, ligadas pelo menu de opções; começam desligadas para não poluir a tela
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
};

import { CATALOGO_INDICADORES, type CategoriaIndicador, type IdIndicador } from '../../../../lib/indicadores/catalogo';

export const CHAVE_CAMADAS = 'renda-plus-camadas-grafico-v1';

// Cores escolhidas no painel de período e desvios
export const CHAVE_CORES_DAS_LINHAS = 'renda-plus-cores-linhas-grafico-v1';

// Título de cada categoria no menu de indicadores
export const ROTULOS_CATEGORIAS: Record<CategoriaIndicador, string> = {
  tendencia: 'Tendência',
  momento: 'Momento',
  volatilidade: 'Volatilidade',
  volume: 'Volume',
};

// Camada salva que liga e desliga cada indicador do catálogo
export const CAMADA_DO_INDICADOR: Record<IdIndicador, keyof CamadasGrafico> = {
  bollinger: 'bandas',
  rsi: 'rsi',
  macd: 'macd',
  estocastico: 'estocastico',
  atr: 'atr',
  mediaVolume: 'mediaVolume',
};

// Ids dos indicadores de painel ligados nas camadas, na ordem do catálogo (o primeiro fica logo abaixo do preço)
export const idsPainelLigados = (camadas: CamadasGrafico): IdIndicador[] =>
  CATALOGO_INDICADORES.filter((indicador) => indicador.local === 'painel' && camadas[CAMADA_DO_INDICADOR[indicador.id]]).map(
    (indicador) => indicador.id,
  );
