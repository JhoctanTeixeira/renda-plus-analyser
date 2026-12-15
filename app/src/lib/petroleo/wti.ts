// Preço spot do WTI (Cushing, EUA) da EIA: série diária em US$ por barril, usada como linha de comparação no gráfico
export type PontoWti = { data: string; valor: number };
// Ponto do WTI no gráfico: preço do candle e data da EIA usada para ele
export type PontoLinhaWti = { time: number; value: number; data: string };
export type RespostaEiaWti = { response?: { data?: { period?: string; value?: string }[] } };

const PRODUTO_WTI = 'EPCWTI';
// Máximo que a API da EIA devolve por consulta: cobre o histórico todo do gráfico (Máx), não só os últimos quatro anos
const QUANTIDADE_DE_DIAS = 5000;

// Parâmetros da consulta à API v2 de petróleo: a série mais recente primeiro, em ordem diária
const parametrosWti = (chave: string) => ({
  api_key: chave,
  frequency: 'daily',
  'data[0]': 'value',
  'facets[product][]': PRODUTO_WTI,
  'sort[0][column]': 'period',
  'sort[0][direction]': 'desc',
  length: QUANTIDADE_DE_DIAS,
});

// Lê a resposta da EIA, descarta linhas sem preço e devolve as datas em ordem crescente
const lerSerieWti = (resposta: RespostaEiaWti): PontoWti[] =>
  (resposta.response?.data ?? [])
    .flatMap((item) => {
      const valor = Number.parseFloat(item.value ?? '');
      return item.period && Number.isFinite(valor) ? [{ data: item.period, valor }] : [];
    })
    .sort((a, b) => a.data.localeCompare(b.data));

// Dia civil (aaaa-mm-dd, em UTC) de um candle, dado em segundos
const diaDoCandle = (time: number): string => new Date(time * 1000).toISOString().slice(0, 10);

// Alinha o WTI aos candles: em dia sem preço do WTI (feriado nos EUA, fim de semana), a linha mantém o último preço.
// Depois da última data da EIA, não há ponto, para não desenhar um preço que não existe.
const alinharWti = (serie: PontoWti[], velas: { time: number }[]): PontoLinhaWti[] => {
  if (serie.length === 0) return [];
  const ultimoDia = serie[serie.length - 1].data;
  const pontos: PontoLinhaWti[] = [];
  let indice = -1;
  for (const vela of velas) {
    const dia = diaDoCandle(vela.time);
    while (indice + 1 < serie.length && serie[indice + 1].data <= dia) indice += 1;
    if (indice < 0 || dia > ultimoDia) continue;
    pontos.push({ time: vela.time, value: serie[indice].valor, data: serie[indice].data });
  }
  return pontos;
};

export { alinharWti, diaDoCandle, lerSerieWti, parametrosWti };
