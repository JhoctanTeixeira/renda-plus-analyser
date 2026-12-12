// Caminho SVG de uma linha de valores, escalada para caber em uma caixa largura x altura (y cresce para baixo)
const caminhoDaLinha = (valores: number[], largura: number, altura: number): string => {
  if (valores.length < 2) return '';
  const menor = Math.min(...valores);
  const maior = Math.max(...valores);
  const faixa = maior - menor || 1;
  return valores
    .map((valor, i) => {
      const x = (i / (valores.length - 1)) * largura;
      const y = altura - ((valor - menor) / faixa) * altura;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
};

// Variação entre o primeiro e o último valor da série (zero sem dados suficientes)
const variacaoDaSerie = (valores: number[]): number => (valores.length < 2 ? 0 : valores[valores.length - 1] - valores[0]);

export { caminhoDaLinha, variacaoDaSerie };
