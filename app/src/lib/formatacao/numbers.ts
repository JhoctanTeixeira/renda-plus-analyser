// Grupos de milhar: "1.000", "1.234.567" (ponto seguido de exatamente três dígitos, até o fim do número)
const GRUPO_MILHAR = /^\d{1,3}(\.\d{3})+$/;

// Converte texto digitado em número no padrão brasileiro: "R$ 1.234,56" -> 1234.56
// Sem vírgula, ponto é decimal ("1.20" -> 1.2), exceto em grupos de milhar ("1.000" -> 1000)
const parseBR = (valor: string): number => {
  const limpo = valor.replace(/R\$/g, '').replace(/\s/g, '');
  if (limpo === '') return NaN;
  if (limpo.includes(',')) return Number(limpo.replace(/\./g, '').replace(',', '.'));
  if (GRUPO_MILHAR.test(limpo)) return Number(limpo.replace(/\./g, ''));
  return Number(limpo);
};

const formatOptions = (casas: number) => ({ minimumFractionDigits: casas, maximumFractionDigits: casas });

// Valores quase zero (ex.: -0,000001) viram 0, para não sair "R$ -0,00"
const formatBRL = (valor: number): string => 'R$ ' + (Math.abs(valor) < 0.005 ? 0 : valor).toLocaleString('pt-BR', formatOptions(2));

// Entrada em porcentagem já multiplicada (ex.: 1,96 para 1,96%)
const formatPercent = (valor: number): string => valor.toLocaleString('pt-BR', formatOptions(2)) + '%';

const formatNumber = (valor: number, casas: number): string => valor.toFixed(casas).replace('.', ',');

const signed = (valor: number): string => (valor > 0 ? '+' : '') + valor;

// Põe "+" antes do texto quando o valor é positivo (o sinal de menos já vem do próprio número)
const comSinal = (valor: number | null, texto: string): string => (valor !== null && valor > 0 ? '+' + texto : texto);

// Cor de token do Chakra para ganho e perda; null ou zero não tem cor
const corDoValor = (valor: number | null): string | undefined =>
  valor === null ? undefined : valor > 0 ? 'ganho.fg' : valor < 0 ? 'perda.fg' : undefined;

// Texto de um campo ao perder o foco: "5000" -> "5.000,00" (ou "R$ 5.000,00" com moeda).
// Texto que não é número é devolvido como foi digitado, para o usuário corrigir.
const formatInput = (texto: string, casas: number, moeda = false): string => {
  const n = parseBR(texto);
  if (!Number.isFinite(n)) return texto;
  const numero = n.toLocaleString('pt-BR', formatOptions(casas));
  return moeda ? 'R$ ' + numero : numero;
};

// Valor curto para eixos de gráfico: 1500 -> "1,5 mil", 2300000 -> "2,3 mi"
const formatCompact = (valor: number): string => {
  const absoluto = Math.abs(valor);
  if (absoluto >= 1e6) return formatNumber(valor / 1e6, 1) + ' mi';
  if (absoluto >= 1e3) return formatNumber(valor / 1e3, 1) + ' mil';
  return formatNumber(valor, 0);
};

// Volume no eixo do gráfico: uma letra só, como 20,9M ou 850K
const formatVolumeDoGrafico = (valor: number): string => {
  const absoluto = Math.abs(valor);
  if (absoluto >= 1e6) return formatNumber(valor / 1e6, 1) + 'M';
  if (absoluto >= 1e3) return formatNumber(valor / 1e3, 0) + 'K';
  return formatNumber(valor, 0);
};

// Formato dos rótulos de preço no eixo do gráfico: vírgula decimal, como no resto do app
const formatoDePrecoDoGrafico = { type: 'custom' as const, formatter: (valor: number) => formatNumber(valor, 2), minMove: 0.01 };

// Valores que podem não existir: vazio quando faltam, para a tabela ficar limpa
const brlOuVazio = (valor: number | null): string =>
  valor === null ? '' : (Math.abs(valor) < 0.005 ? 0 : valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pctOuVazio = (valor: number | null): string =>
  valor === null ? '' : (valor * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const numOuVazio = (valor: number | null): string =>
  valor === null ? '' : valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export {
  formatoDePrecoDoGrafico,
  brlOuVazio,
  pctOuVazio,
  numOuVazio,
  parseBR,
  formatBRL,
  formatPercent,
  formatNumber,
  formatCompact,
  formatInput,
  signed,
  comSinal,
  corDoValor,
  formatVolumeDoGrafico,
};
