// Retorno da PUT vendida, coberta por garantia na renda fixa (Renda Plus).
type EntradasCalculadora = {
  premio: number;
  qtd: number;
  strike: number;
  preco: number; // preço da ação no vencimento (NaN = não informado: sem exercício)
  recompra: number; // NaN = sem recompra
  dias: number; // NaN = não informado
  taxa: number; // decimal ao ano (ex.: 0,1375); NaN = sem juros
};

type ResultadoCalculadora = {
  garantia: number;
  premioTotal: number;
  resultado: number;
  retorno: number;
  anual: number;
  maximo: number;
  juros: number;
  total: number;
  anualTotal: number;
};

const calcular = (e: EntradasCalculadora): ResultadoCalculadora => {
  const garantia = e.strike * e.qtd;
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
  const juros = Number.isFinite(e.taxa) && temDias ? garantia * ((1 + e.taxa) ** (e.dias / 365) - 1) : 0;
  const total = ((resultado + juros) / garantia) * 100;

  return {
    garantia,
    premioTotal,
    resultado,
    retorno,
    anual: temDias ? (retorno * 365) / e.dias : NaN,
    maximo,
    juros,
    total,
    anualTotal: temDias ? (total * 365) / e.dias : NaN,
  };
};

export { calcular };
export type { EntradasCalculadora, ResultadoCalculadora };
