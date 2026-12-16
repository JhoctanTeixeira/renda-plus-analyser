import { createContext } from 'react';

// Prêmio, quantidade e strike do simulador. A calculadora de retorno usa como ponto de partida e continua editável.
// premio é o preço de entrada da venda (o mesmo que a trava usa), e o gráfico calcula o equilíbrio com ele.
// vol (%) e venc (dd/mm/aaaa) são lidos pelo gráfico para a faixa esperada e a linha de vencimento
// codigo é o código da opção na planilha importada (vazio sem planilha ou sem a série escolhida); o gráfico o mostra nos rótulos
// compraStrike, compraPremio e compraVol são a compra de proteção da trava (vazios sem PUT vendida no simulador)
type ValoresSimulacao = {
  ativo: string;
  premio: string;
  qtd: string;
  strike: string;
  vol: string;
  venc: string;
  codigo: string;
  compraStrike: string;
  compraPremio: string;
  compraVol: string;
};

const VALORES_VAZIOS: ValoresSimulacao = {
  ativo: '',
  premio: '',
  qtd: '',
  strike: '',
  vol: '',
  venc: '',
  codigo: '',
  compraStrike: '',
  compraPremio: '',
  compraVol: '',
};

type ContextoValores = { valores: ValoresSimulacao; publicar: (valores: ValoresSimulacao) => void };

const ContextoValoresSimulacao = createContext<ContextoValores>({ valores: VALORES_VAZIOS, publicar: () => {} });

export { ContextoValoresSimulacao, VALORES_VAZIOS };
export type { ValoresSimulacao, ContextoValores };
