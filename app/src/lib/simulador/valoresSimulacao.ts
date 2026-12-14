import { createContext } from 'react';

// Prêmio, quantidade e strike do simulador. A calculadora de retorno usa como ponto de partida e continua editável.
// vol (%) e venc (dd/mm/aaaa) são lidos pelo gráfico para a faixa esperada e a linha de vencimento
// codigo é o código da opção na planilha importada (vazio sem planilha ou sem a série escolhida); o gráfico o mostra nos rótulos
type ValoresSimulacao = {
  ativo: string;
  premio: string;
  qtd: string;
  strike: string;
  vol: string;
  venc: string;
  codigo: string;
};

const VALORES_VAZIOS: ValoresSimulacao = { ativo: '', premio: '', qtd: '', strike: '', vol: '', venc: '', codigo: '' };

type ContextoValores = { valores: ValoresSimulacao; publicar: (valores: ValoresSimulacao) => void };

const ContextoValoresSimulacao = createContext<ContextoValores>({ valores: VALORES_VAZIOS, publicar: () => {} });

export { ContextoValoresSimulacao, VALORES_VAZIOS };
export type { ValoresSimulacao, ContextoValores };
