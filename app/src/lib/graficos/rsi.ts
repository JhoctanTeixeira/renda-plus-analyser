// RSI de Wilder: força relativa dos ganhos e perdas dos últimos N fechamentos (0 a 100)
type Fechamento = { time: number; close: number };
type PontoRsi = { time: number; value: number };

const calculateRsi = (dados: Fechamento[], periodo = 14): PontoRsi[] => {
  if (dados.length <= periodo) return [];
  const saida: PontoRsi[] = [];
  let ganhoMedio = 0;
  let perdaMedia = 0;
  for (let i = 1; i <= periodo; i++) {
    const variacao = dados[i].close - dados[i - 1].close;
    ganhoMedio += Math.max(variacao, 0) / periodo;
    perdaMedia += Math.max(-variacao, 0) / periodo;
  }
  saida.push({ time: dados[periodo].time, value: valorRsi(ganhoMedio, perdaMedia) });
  for (let i = periodo + 1; i < dados.length; i++) {
    const variacao = dados[i].close - dados[i - 1].close;
    ganhoMedio = (ganhoMedio * (periodo - 1) + Math.max(variacao, 0)) / periodo;
    perdaMedia = (perdaMedia * (periodo - 1) + Math.max(-variacao, 0)) / periodo;
    saida.push({ time: dados[i].time, value: valorRsi(ganhoMedio, perdaMedia) });
  }
  return saida;
};

// Sem perdas, o RSI é 100; sem ganhos nem perdas (preço parado), 50
const valorRsi = (ganho: number, perda: number): number => {
  if (perda === 0) return ganho === 0 ? 50 : 100;
  return 100 - 100 / (1 + ganho / perda);
};

export { calculateRsi };
export type { PontoRsi };
