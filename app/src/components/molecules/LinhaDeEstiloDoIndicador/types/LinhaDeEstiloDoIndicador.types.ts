import type { ConfigDaLinha, TipoDeLinha } from '../../../../lib/indicadores/estiloDasLinhas';

export type LinhaDeEstiloDoIndicadorProps = {
  nome: string;
  cor: string;
  onMudarCor: (cor: string) => void;
  config: ConfigDaLinha;
  // Tipos de desenho que esta linha aceita (ex.: a banda de Bollinger não vira colunas)
  tiposDisponiveis: TipoDeLinha[];
  onMudarConfig: (parcial: Partial<ConfigDaLinha>) => void;
  dentroDaTelaCheia?: boolean;
};
