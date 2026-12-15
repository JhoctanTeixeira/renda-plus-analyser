import { AreaSeries, HistogramSeries, LineSeries, LineType, type IChartApi, type ISeriesApi, type SeriesPartialOptionsMap } from 'lightweight-charts';
import { comAlpha } from '../../../../lib/graficos/cores';
import { formatoDePrecoDoGrafico } from '../../../../lib/formatacao/numbers';
import { minimoNaJanela } from '../../../../lib/graficos/chartWindow';
import type { TipoDeLinha } from '../../../../lib/indicadores/estiloDasLinhas';

type SerieDaLinha = ISeriesApi<'Line' | 'Histogram' | 'Area'>;

// Cria a série do tipo escolhido. Os tipos de linha (linha, degraus, círculos) usam LineSeries; o resto muda a família da série
const criarSerieDaLinha = (chart: IChartApi, cor: string, tipo: TipoDeLinha, painel = 0, extras: SeriesPartialOptionsMap['Line'] = {}): SerieDaLinha => {
  if (tipo === 'colunas') {
    return chart.addSeries(HistogramSeries, { color: cor, priceLineVisible: false, lastValueVisible: false, ...extras } as never, painel) as unknown as SerieDaLinha;
  }
  if (tipo === 'area') {
    return chart.addSeries(
      AreaSeries,
      { lineColor: cor, topColor: comAlpha(cor, 0.35), bottomColor: comAlpha(cor, 0.02), lineWidth: 1, priceLineVisible: false, lastValueVisible: true, priceFormat: formatoDePrecoDoGrafico, ...extras } as never,
      painel,
    ) as unknown as SerieDaLinha;
  }
  return chart.addSeries(
    LineSeries,
    {
      color: cor,
      lineWidth: 1,
      lineType: tipo === 'degraus' ? LineType.WithSteps : LineType.Simple,
      lineVisible: tipo !== 'circulos',
      pointMarkersVisible: tipo === 'circulos',
      priceLineVisible: false,
      lastValueVisible: true,
      priceFormat: formatoDePrecoDoGrafico,
      ...extras,
    } as never,
    painel,
  ) as unknown as SerieDaLinha;
};

// Cor da série conforme a família: área tem cor da linha e preenchimento; o resto usa a cor única
const opcoesDeCor = (tipo: TipoDeLinha, cor: string) =>
  tipo === 'area' ? { lineColor: cor, topColor: comAlpha(cor, 0.35), bottomColor: comAlpha(cor, 0.02) } : { color: cor, lineColor: cor };

// Colunas partem do menor valor visível no período, não do zero, para as barras ficarem legíveis numa faixa de preço
const aplicarBaseDasColunas = (serie: SerieDaLinha | undefined, tipo: TipoDeLinha, pontos: { time: number; value: number }[], periodo: string) => {
  const base = minimoNaJanela(pontos, periodo);
  if (!serie || tipo !== 'colunas' || base === undefined) return;
  serie.applyOptions({ base } as never);
};

export { aplicarBaseDasColunas, criarSerieDaLinha, opcoesDeCor, type SerieDaLinha };
