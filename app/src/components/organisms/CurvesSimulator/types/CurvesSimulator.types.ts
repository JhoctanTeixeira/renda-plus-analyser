import type { SavedCurve, SimulatorMode } from '../../../../lib/simulador/curvas';
import type { PricingParams } from '../../../../lib/simulador/simulator';

export type CurvesSimulatorProps = {
  p: PricingParams;
  modo: SimulatorMode;
  onModo: (m: SimulatorMode) => void;
  curvas: SavedCurve[];
  onCurvas: (c: SavedCurve[]) => void;
  // Data de início do controle de tempo (último negócio da opção ou hoje) e vencimento, dd/mm/aaaa
  dataInicial: string;
  venc: string;
};

// Texto da tabela de curvas, conforme o modo, para explicar o que cada linha faz
export const DESCRICAO_DA_TABELA: Record<SimulatorMode, string> = {
  datas: 'Cada curva mostra um tipo de resultado em uma data da tabela.',
  tempo: 'Linhas com "Data do controle" seguem o controle deslizante acima. As outras ficam na data escolhida na linha.',
  vol: 'Linhas com volatilidade em branco seguem o controle deslizante acima. Com volatilidade digitada, ficam fixas nela.',
};
