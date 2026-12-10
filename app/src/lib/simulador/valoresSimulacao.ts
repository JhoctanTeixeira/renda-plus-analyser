import { createContext } from 'react';

// Prêmio, quantidade e strike do simulador. A calculadora de retorno usa como ponto de partida e continua editável.
type ValoresSimulacao = { ativo: string; premio: string; qtd: string; strike: string };

const VALORES_VAZIOS: ValoresSimulacao = { ativo: '', premio: '', qtd: '', strike: '' };

type ContextoValores = { valores: ValoresSimulacao; publicar: (valores: ValoresSimulacao) => void };

const ContextoValoresSimulacao = createContext<ContextoValores>({ valores: VALORES_VAZIOS, publicar: () => {} });

export { ContextoValoresSimulacao, VALORES_VAZIOS };
export type { ValoresSimulacao, ContextoValores };
