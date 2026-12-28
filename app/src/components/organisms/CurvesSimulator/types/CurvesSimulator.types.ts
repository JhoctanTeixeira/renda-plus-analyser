import type { PricingParams, SavedLeg } from '../../../../lib/simulador/simulator';
import type { AnaliseDaSerie } from '../../../../lib/mercado/opcoesAnalytics';
import type { SavedCurve, SimulatorMode } from '../../../../lib/simulador/curvas';

export type CurvesSimulatorProps = {
  // Cotação do ativo e taxa de juros: o gráfico usa o preço da ação
  mercado: Pick<PricingParams, 'S' | 'r'>;
  pernas: SavedLeg[];
  // Análises da brapi (volatilidade implícita) das séries da cesta; vazio quando não há
  analises: AnaliseDaSerie[];
  modo: SimulatorMode;
  onModo: (modo: SimulatorMode) => void;
  curvas: SavedCurve[];
  onCurvas: (curvas: SavedCurve[]) => void;
  dataInicial: string;
};

export const DESCRICAO_DA_TABELA: Record<SimulatorMode, string> = {
  datas: 'Cada curva mostra um tipo de resultado em uma data da tabela.',
  tempo: 'Linhas com "Data do controle" seguem o controle deslizante acima. As outras ficam na data escolhida na linha.',
  vol: 'Volatilidade em branco segue o controle deslizante acima. Digitada numa opção, ela fica fixa só naquela opção.',
};
