// Posições (índices) do maior e do menor valor da lista; null quando não há diferença a destacar
const extremosDaLista = (valores: number[]): { maior: number | null; menor: number | null } => {
  if (valores.length < 2) return { maior: null, menor: null };
  const menorValor = Math.min(...valores);
  const maiorValor = Math.max(...valores);
  if (menorValor === maiorValor) return { maior: null, menor: null };
  return { maior: valores.indexOf(maiorValor), menor: valores.indexOf(menorValor) };
};

export { extremosDaLista };
