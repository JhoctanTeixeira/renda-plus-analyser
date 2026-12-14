import type { ReactNode } from 'react';

// Um valor da legenda (superior, média ou inferior) com a cor que ele usa no gráfico
export type ValorDaLegendaDeBandas = { texto: string; cor: string };

export type LinhaDaLegendaDeBandasProps = {
  periodo: number | string;
  // Quantidade de desvios desta banda (1 ou 2), mostrada no rótulo "SMA close n"
  desvios: number | string;
  // Superior, média e inferior, nesta ordem
  valores: [ValorDaLegendaDeBandas, ValorDaLegendaDeBandas, ValorDaLegendaDeBandas];
  // Conteúdo extra no fim da linha (ex.: aviso de "fixado" e botão de mostrar/ocultar)
  children?: ReactNode;
};
