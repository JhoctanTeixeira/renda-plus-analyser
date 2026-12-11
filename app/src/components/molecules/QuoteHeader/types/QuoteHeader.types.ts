import type { Cotacao } from '../../../../lib/mercado/quote';
import type { ReactNode } from 'react';

export type QuoteHeaderProps = {
  cotacao: Cotacao;
  // Versão menor, para sobrepor o gráfico
  compacto?: boolean;
  // Elemento na primeira linha, à direita do nome (ex.: menu do gráfico)
  acoes?: ReactNode;
  // Texto ao lado da caixa do título, fora da borda de destaque (ex.: valores da vela)
  complemento?: ReactNode;
  // Esconde o nome da empresa (ex.: em tela cheia, para ganhar espaço)
  ocultarNome?: boolean;
};
