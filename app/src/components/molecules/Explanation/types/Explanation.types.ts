import type { ReactNode } from 'react';

export type Fonte = { label: string; url: string };

export type ExplanationProps = {
  // Nome do cartão, usado no título do diálogo
  titulo: string;
  children: ReactNode;
  fontes?: Fonte[];
  // Botão da barra de ferramentas: mesmo tamanho e contorno dos botões ao lado
  barra?: boolean;
  // Diálogo sem portal, para quando o gráfico está em tela cheia
  dentroDaTelaCheia?: boolean;
};
