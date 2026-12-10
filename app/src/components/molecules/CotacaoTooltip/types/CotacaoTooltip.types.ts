export type PontoDaDica = { dataKey?: string | number; value?: number | string };

export type CotacaoTooltipProps = {
  active?: boolean;
  payload?: PontoDaDica[];
  label?: number | string;
  precoAtual: number;
  nomesDasCurvas: string[];
  // Data de hoje, dd/MM
  data: string;
};
