// Marcas redondas do eixo (1, 2, 2,5 ou 5 × 10ⁿ) dentro de [min, max], com cerca de `alvo` marcas (padrão 14, parecido com o opcoes.net).
// Evita marcas com valores quebrados como 56,03 no fim do eixo.
const PASSOS_REDONDOS = [1, 2, 2.5, 5, 10];

const passoRedondo = (intervaloBruto: number): number => {
  const potencia = 10 ** Math.floor(Math.log10(intervaloBruto));
  const fracao = intervaloBruto / potencia;
  const passo = PASSOS_REDONDOS.find((p) => fracao <= p) ?? 10;
  return passo * potencia;
};

const marcasDoEixo = (min: number, max: number, alvo = 14): number[] => {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min || alvo < 2) return [];
  const passo = passoRedondo((max - min) / (alvo - 1));
  const marcas: number[] = [];
  for (let i = Math.ceil(min / passo); i * passo <= max; i++) {
    marcas.push(Number((i * passo).toFixed(10)));
  }
  return marcas;
};

export { marcasDoEixo };
