import type { ConfigDaLinha } from '../../../../lib/indicadores/estiloDasLinhas';

export type PainelDaAparenciaDaLinhaProps = {
  nome: string;
  config: ConfigDaLinha;
  onMudarConfig: (parcial: Partial<ConfigDaLinha>) => void;
};
