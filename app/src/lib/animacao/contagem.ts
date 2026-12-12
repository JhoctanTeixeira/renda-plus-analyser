// Valor no meio de uma contagem: t vai de 0 (valor de partida) a 1 (valor final), com desaceleração no fim
const valorNoPasso = (de: number, para: number, t: number): number => {
  const suave = 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  return de + (para - de) * suave;
};

export { valorNoPasso };
