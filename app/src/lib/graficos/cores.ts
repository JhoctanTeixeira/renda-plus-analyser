// Cor em hex (#RRGGBB) com transparência, no formato que o gráfico aceita (rgba)
const comAlpha = (hex: string, alpha: number): string => {
  const valor = parseInt(hex.slice(1), 16);
  return `rgba(${(valor >> 16) & 255}, ${(valor >> 8) & 255}, ${valor & 255}, ${alpha})`;
};

export { comAlpha };
