// Faixa de preço provável até o vencimento, a partir da volatilidade anual e dos dias úteis restantes (base 252)
const DIAS_UTEIS_POR_ANO = 252;

const faixaEsperada = (preco: number, vol: number, diasUteis: number): { superior: number; inferior: number } => {
  const desvio = vol * Math.sqrt(Math.max(0, diasUteis) / DIAS_UTEIS_POR_ANO);
  return { superior: preco * Math.exp(desvio), inferior: preco * Math.exp(-desvio) };
};

export { faixaEsperada };
