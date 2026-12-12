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
  vencimento: false,
};

export const CHAVE_CAMADAS = 'renda-plus-camadas-grafico-v1';

// Cores escolhidas no painel de período e desvios
export const CHAVE_CORES_DAS_LINHAS = 'renda-plus-cores-linhas-grafico-v1';
