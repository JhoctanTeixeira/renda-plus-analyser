import { LineStyle, LineType } from 'lightweight-charts';
import type { ConfigDaLinha, EstiloDoTraco } from '../../../../lib/indicadores/estiloDasLinhas';

const TRACO: Record<EstiloDoTraco, LineStyle> = {
  solido: LineStyle.Solid,
  tracejado: LineStyle.Dashed,
  pontilhado: LineStyle.Dotted,
};

// Opções de uma série de linha para a configuração escolhida; área e colunas não existem em linha, então desenham como linha
export const aparenciaDaLinha = (config: ConfigDaLinha) => ({
  lineStyle: TRACO[config.estilo],
  lineWidth: config.espessura as 1 | 2 | 3 | 4,
  lineType: config.tipo === 'degraus' ? LineType.WithSteps : LineType.Simple,
  lineVisible: config.tipo !== 'circulos',
  pointMarkersVisible: config.tipo === 'circulos',
});
