import type { Cotacao } from '../../../../lib/mercado/quote';
import type { ReactNode } from 'react';

export type QuoteHeaderProps = {
  cotacao: Cotacao;
  // Versão menor, para sobrepor o gráfico
  compacto?: boolean;
  // Texto ao lado da caixa do título, fora da borda de destaque (ex.: valores da vela)
  complemento?: ReactNode;
};
