import { useState } from 'react';

// Quantas cotações recentes ficam na memória, por ticker (a partir de quando a página abre)
const TAMANHO_DO_HISTORICO = 30;

type Historico = { ticker: string; valores: number[] };

// Preços recentes do ticker, para o mini gráfico da faixa. Muda de série quando o ticker muda; sem cotação, não registra nada
const useHistoricoDePrecos = (ticker: string, preco: number | null): number[] => {
  const [historico, setHistorico] = useState<Historico>({ ticker, valores: preco === null ? [] : [preco] });
  let atual = historico;
  if (preco === null) return [];
  if (historico.ticker !== ticker) {
    atual = { ticker, valores: [preco] };
    setHistorico(atual);
  } else if (historico.valores[historico.valores.length - 1] !== preco) {
    atual = { ticker, valores: [...historico.valores, preco].slice(-TAMANHO_DO_HISTORICO) };
    setHistorico(atual);
  }
  return atual.valores;
};

export { useHistoricoDePrecos };
