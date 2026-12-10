import type { ISeriesApi } from 'lightweight-charts';

export type VelaLegenda = { open: number; high: number; low: number; close: number; variacao?: number; variacaoPercentual?: number };

export type Legenda = { sup?: number; med?: number; inf?: number; vela?: VelaLegenda };

export type TipoGrafico = 'candles' | 'barras' | 'linha' | 'area' | 'baseline';

export type EscalaPreco = 'normal' | 'log' | 'percentual' | 'indexado';

export type SeriePreco = ISeriesApi<'Candlestick' | 'Bar' | 'Line' | 'Area' | 'Baseline'>;
