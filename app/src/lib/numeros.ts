// Converte texto digitado em número no padrão brasileiro: "R$ 1.234,56" -> 1234.56
const parseBR = (valor: string): number => {
  const limpo = valor.replace(/R\$/g, '').replace(/\s/g, '');
  if (limpo === '') return NaN;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  return Number(normalizado);
};

const opcoesFormato = (casas: number) => ({ minimumFractionDigits: casas, maximumFractionDigits: casas });

const brl = (valor: number): string => 'R$ ' + valor.toLocaleString('pt-BR', opcoesFormato(2));

// Entrada em porcentagem já multiplicada (ex.: 1,96 para 1,96%)
const pct = (valor: number): string => valor.toLocaleString('pt-BR', opcoesFormato(2)) + '%';

const numero = (valor: number, casas: number): string => valor.toFixed(casas).replace('.', ',');

const sinal = (valor: number): string => (valor > 0 ? '+' : '') + valor;

export { parseBR, brl, pct, numero, sinal };
