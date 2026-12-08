// Converte texto digitado em número no padrão brasileiro: "R$ 1.234,56" -> 1234.56
const parseBR = (valor: string): number => {
  const limpo = valor.replace(/R\$/g, '').replace(/\s/g, '');
  if (limpo === '') return NaN;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  return Number(normalizado);
};

const brl = (valor: number): string =>
  'R$ ' + valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pct = (valor: number): string =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';

export { parseBR, brl, pct };
