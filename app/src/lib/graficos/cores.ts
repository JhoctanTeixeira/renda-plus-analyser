// Cor válida para guardar: hex de 6 dígitos ou rgba(r, g, b, a), que o seletor grava quando a cor tem transparência
const COR_VALIDA = /^(#[0-9a-f]{6}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*[\d.]+\s*\))$/i;
const ehCorValida = (valor: unknown): valor is string => typeof valor === 'string' && COR_VALIDA.test(valor);

// Canais RGB de uma cor em hex (#RRGGBB) ou rgba(r, g, b, a), que o seletor grava quando a cor tem transparência
const canaisRgb = (cor: string): [number, number, number] => {
  if (cor.startsWith('rgb')) {
    const [r, g, b] = cor.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
    return [r, g, b];
  }
  const valor = parseInt(cor.slice(1), 16);
  return [(valor >> 16) & 255, (valor >> 8) & 255, valor & 255];
};

// Cor (hex ou rgba) com a transparência dada, no formato que o gráfico aceita (rgba)
const comAlpha = (cor: string, alpha: number): string => {
  const [r, g, b] = canaisRgb(cor);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export { comAlpha, ehCorValida };
