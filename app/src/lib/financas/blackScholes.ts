// Black-Scholes para PUT e CALL (aproximação europeia). T em anos (dias úteis / 252); vol e juros em decimal.
type Tipo = 'put' | 'call';
type Gregas = { preco: number; delta: number; gama: number; tetaDia: number; vega: number };

// Distribuição normal padrão (erfc de Numerical Recipes, erro menor que 1,2e-7)
const normalCDF = (x: number): number => {
  const z = Math.abs(x / Math.SQRT2);
  const t = 1 / (1 + 0.5 * z);
  const erfc =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? 1 - 0.5 * erfc : 0.5 * erfc;
};

const normalPDF = (x: number): number => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);

const bs = (tipo: Tipo, S: number, K: number, T: number, vol: number, r: number): Gregas => {
  if (T <= 0 || vol <= 0 || S <= 0 || K <= 0) {
    const intrinseco = tipo === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0);
    return { preco: intrinseco, delta: 0, gama: 0, tetaDia: 0, vega: 0 };
  }
  const raiz = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + (vol * vol) / 2) * T) / (vol * raiz);
  const d2 = d1 - vol * raiz;
  const desc = Math.exp(-r * T);
  const pdf1 = normalPDF(d1);
  const gama = pdf1 / (S * vol * raiz);
  const vega = (S * pdf1 * raiz) / 100; // variação do prêmio para 1 ponto percentual de volatilidade
  if (tipo === 'call') {
    return {
      preco: S * normalCDF(d1) - K * desc * normalCDF(d2),
      delta: normalCDF(d1),
      gama,
      vega,
      tetaDia: (-S * pdf1 * vol) / (2 * raiz) / 252 - (r * K * desc * normalCDF(d2)) / 252,
    };
  }
  return {
    preco: K * desc * normalCDF(-d2) - S * normalCDF(-d1),
    delta: normalCDF(d1) - 1,
    gama,
    vega,
    tetaDia: (-S * pdf1 * vol) / (2 * raiz) / 252 + (r * K * desc * normalCDF(-d2)) / 252,
  };
};

// Volatilidade implícita por bisseção: a que faz o preço teórico igualar o prêmio. null se não houver solução.
const impliedVolatility = (tipo: Tipo, S: number, K: number, T: number, r: number, premio: number): number | null => {
  if (T <= 0 || premio <= 0 || S <= 0 || K <= 0) return null;
  let lo = 0.001;
  let hi = 5;
  if (bs(tipo, S, K, T, hi, r).preco < premio || bs(tipo, S, K, T, lo, r).preco > premio) return null;
  for (let i = 0; i < 100; i++) {
    const meio = (lo + hi) / 2;
    if (bs(tipo, S, K, T, meio, r).preco > premio) hi = meio;
    else lo = meio;
  }
  return (lo + hi) / 2;
};

export { bs, normalCDF, impliedVolatility };
export type { Tipo, Gregas };
