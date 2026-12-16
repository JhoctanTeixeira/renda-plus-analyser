import type { PernaTrava } from './trava';

// Resultado da operação no vencimento, em reais (já multiplicado pela quantidade): a PUT vendida sozinha e com a compra de proteção
export type ResultadosNoVencimento = { pura: number; comTrava: number };

// Sem preço da ação no vencimento, o resultado não é calculado
export const resultadosNoVencimento = (venda: PernaTrava, compra: PernaTrava, precoAcao: number): ResultadosNoVencimento | null => {
  if (!Number.isFinite(precoAcao)) return null;
  // Quanto a venda paga se a ação fecha abaixo do strike vendido; a compra só rende abaixo do strike comprado
  const pagoPelaVenda = Math.max(0, venda.strike - precoAcao);
  const recebidoPelaCompra = Math.max(0, compra.strike - precoAcao);
  return {
    pura: (venda.premio - pagoPelaVenda) * venda.quantidade,
    comTrava: (venda.premio - compra.premio - pagoPelaVenda + recebidoPelaCompra) * venda.quantidade,
  };
};
