import type { ReactNode } from 'react';

// Valor da linha com a cor da linha de onde ele vem (ex.: a média em uma cor e a banda em outra)
export type ValorDaLinha = { texto: string; cor?: string };

export type LinhaDeIndicadorNoGraficoProps = {
  // Nome com os parâmetros, como "SMA 20" ou "BB 20 SMA close 2"
  titulo: string;
  // Último valor de cada linha, já formatado e com sua cor; vazio quando o indicador está oculto ou sem dados
  valores: ValorDaLinha[];
  oculto: boolean;
  onAlternarOculto: () => void;
  onRemover: () => void;
  // Botão de parâmetros, montado por quem usa a linha
  // Engrenagem da linha; ausente quando a configuração fica em outra linha (ex.: as duas bandas usam o mesmo editor)
  configuracao?: ReactNode;
  // Texto extra no fim da linha (ex.: "· fixado")
  extra?: ReactNode;
};
