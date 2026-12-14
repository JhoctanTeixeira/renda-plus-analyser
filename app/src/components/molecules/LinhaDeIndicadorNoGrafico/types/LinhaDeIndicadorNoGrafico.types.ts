import type { ReactNode } from 'react';

export type LinhaDeIndicadorNoGraficoProps = {
  // Nome com os parâmetros, como "SMA 20" ou "BB 20 SMA close 2"
  titulo: string;
  // Último valor de cada linha, já formatado; vazio quando o indicador está oculto ou sem dados
  valores: string[];
  oculto: boolean;
  onAlternarOculto: () => void;
  onRemover: () => void;
  // Botão de parâmetros, montado por quem usa a linha
  configuracao: ReactNode;
  // Texto extra no fim da linha (ex.: "· fixado")
  extra?: ReactNode;
};
