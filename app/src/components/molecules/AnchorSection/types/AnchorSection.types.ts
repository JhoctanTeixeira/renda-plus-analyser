import type { ReactNode } from 'react';

export type AnchorSectionProps = {
  id: string;
  children: ReactNode;
  // "inteira": sempre a largura toda. "metade": uma coluna a partir de md. "ultrawide": largura toda até 2xl, uma coluna a partir de 2xl.
  largura?: 'inteira' | 'metade' | 'ultrawide';
  // Sem padding do cartão: o conteúdo cuida do próprio espaçamento (ex.: gráfico)
  semPadding?: boolean;
  // No celular, o cartão ocupa a largura da tela, sem borda nem cantos arredondados, colado na barra de cima (desfaz o espaço da página)
  ocupaTelaNoCelular?: boolean;
};
