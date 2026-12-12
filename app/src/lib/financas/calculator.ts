// Retorno da PUT vendida, coberta por garantia na renda fixa (Renda Plus).
type CalculatorInput = {
  premio: number;
  qtd: number;
  strike: number;
  garantia: number; // NaN = não informada: strike × quantidade
  preco: number; // preço da ação no vencimento (NaN = não informado: sem exercício)
  recompra: number; // NaN = sem recompra
  dias: number; // dias úteis até o vencimento; NaN = não informado
  taxa: number; // decimal ao ano (ex.: 0,1375); NaN = sem juros
};

// Dias úteis por ano, a mesma base do simulador (B3): juros e anualizado usam esta base
const BASE_DIAS_ANO = 252;

type CalculatorResult = {
  garantia: number;
  premioTotal: number;
  resultado: number;
  retorno: number;
  anual: number;
  maximo: number;
  juros: number;
  premioMaisJuros: number;
  total: number;
  anualTotal: number;
};

const calculate = (e: CalculatorInput): CalculatorResult => {
  const garantia = Number.isFinite(e.garantia) ? e.garantia : e.strike * e.qtd;
  const premioTotal = e.premio * e.qtd;

  let resultado = premioTotal;
  if (Number.isFinite(e.recompra)) {
    resultado = (e.premio - e.recompra) * e.qtd;
  } else if (Number.isFinite(e.preco) && e.preco < e.strike) {
    resultado = (e.premio - (e.strike - e.preco)) * e.qtd;
  }

  const temDias = Number.isFinite(e.dias) && e.dias > 0;
  const retorno = (resultado / garantia) * 100;
  const maximo = (premioTotal / garantia) * 100;
  const juros = Number.isFinite(e.taxa) && temDias ? garantia * ((1 + e.taxa) ** (e.dias / BASE_DIAS_ANO) - 1) : 0;
  const total = ((resultado + juros) / garantia) * 100;

  return {
    garantia,
    premioTotal,
    resultado,
    retorno,
    anual: temDias ? (retorno * BASE_DIAS_ANO) / e.dias : NaN,
    maximo,
    juros,
    premioMaisJuros: resultado + juros,
    total,
    anualTotal: temDias ? (total * BASE_DIAS_ANO) / e.dias : NaN,
  };
};

export { calculate };
export type { CalculatorInput, CalculatorResult };
