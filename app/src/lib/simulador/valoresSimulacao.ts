import { createContext } from 'react';

// Prêmio, quantidade e strike do simulador. A calculadora de retorno usa como ponto de partida e continua editável.
// vol (%) e venc (dd/mm/aaaa) são lidos pelo gráfico para a faixa esperada e a linha de vencimento
type ValoresSimulacao = { ativo: string; premio: string; qtd: string; strike: string; vol: string; venc: string };

const VALORES_VAZIOS: ValoresSimulacao = { ativo: '', premio: '', qtd: '', strike: '', vol: '', venc: '' };

type ContextoValores = { valores: ValoresSimulacao; publicar: (valores: ValoresSimulacao) => void };

const ContextoValoresSimulacao = createContext<ContextoValores>({ valores: VALORES_VAZIOS, publicar: () => {} });

export { ContextoValoresSimulacao, VALORES_VAZIOS };
export type { ValoresSimulacao, ContextoValores };
