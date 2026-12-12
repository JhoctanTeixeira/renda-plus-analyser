// Tickers que a brapi responde sem token, conforme a documentação: são os únicos que a lista aceita por enquanto
const TICKERS_GRATUITOS = ['PETR4', 'MGLU3', 'VALE3', 'ITUB4'];

// Mesma lista em texto, para as mensagens da tela (ex.: "PETR4, MGLU3, VALE3 e ITUB4")
const TEXTO_TICKERS_GRATUITOS = `${TICKERS_GRATUITOS.slice(0, -1).join(', ')} e ${TICKERS_GRATUITOS[TICKERS_GRATUITOS.length - 1]}`;

// Lista de abas quando o usuário ainda não escolheu nenhum outro ticker
const LISTA_INICIAL_DE_TICKERS = ['PETR4'];

// O que foi digitado: o ticker em maiúsculas, ou o motivo de não aceitar
type ResultadoDigitacao = { ok: true; ticker: string } | { ok: false; motivo: 'vazio' | 'sem_token' };

const interpretarTickerDigitado = (texto: string): ResultadoDigitacao => {
  const ticker = texto.trim().toUpperCase();
  if (!ticker) return { ok: false, motivo: 'vazio' };
  if (!TICKERS_GRATUITOS.includes(ticker)) return { ok: false, motivo: 'sem_token' };
  return { ok: true, ticker };
};

// Acrescenta um ticker gratuito no fim da lista, sem repetir e sem aceitar os que exigem token
const adicionarTicker = (lista: readonly string[], ticker: string): string[] => {
  if (lista.includes(ticker) || !TICKERS_GRATUITOS.includes(ticker)) return [...lista];
  return [...lista, ticker];
};

// Tira um ticker da lista; a lista nunca fica vazia
const removerTicker = (lista: readonly string[], ticker: string): string[] => {
  if (lista.length <= 1) return [...lista];
  return lista.filter((item) => item !== ticker);
};

export { TICKERS_GRATUITOS, TEXTO_TICKERS_GRATUITOS, LISTA_INICIAL_DE_TICKERS, interpretarTickerDigitado, adicionarTicker, removerTicker };
export type { ResultadoDigitacao };
