import type { ReactNode } from 'react';

// No celular, a faixa alterna entre a cotação e a taxa de juros, com o ticker em cada slide
export const INTERVALO_DO_CARROSSEL_MS = 4000;
export const SLIDE_COTACAO = 0;
export const SLIDE_JUROS = 1;

// Desktop: o botão de recarregar fica à esquerda da logo do ativo, que vem antes do ticker
export type FaixaCotacaoProps = {
  logo?: ReactNode;
  acoes?: ReactNode;
};
