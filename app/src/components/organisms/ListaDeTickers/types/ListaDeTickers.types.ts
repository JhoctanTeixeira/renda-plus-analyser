import type { ReactNode } from 'react';
import { TEXTO_TICKERS_GRATUITOS } from '../../../../lib/mercado/tickersGratuitos';

// Chave do navegador com a lista de abas de tickers do gráfico
export const CHAVE_LISTA_TICKERS = 'renda-plus-lista-tickers-v1';

// Aviso quando o ticker digitado exige token (ainda não liberado nesta versão)
export const MENSAGEM_SEM_TOKEN = `Por enquanto só funcionam sem token: ${TEXTO_TICKERS_GRATUITOS}.`;

export type ListaDeTickersProps = {
  // Ações do gráfico à direita da barra (ex.: menu de opções)
  acoes?: ReactNode;
};
