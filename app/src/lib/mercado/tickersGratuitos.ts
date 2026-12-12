// Tickers que a brapi responde sem token, conforme a documentação: são os únicos que a lista aceita por enquanto
const TICKERS_GRATUITOS = ['PETR4', 'MGLU3', 'VALE3', 'ITUB4'];

// Lista de abas quando o usuário ainda não escolheu nenhum outro ticker
const LISTA_INICIAL_DE_TICKERS = ['PETR4'];

// Gratuitos que ainda não estão na lista, na mesma ordem de TICKERS_GRATUITOS
const tickersParaAdicionar = (lista: readonly string[]): string[] => TICKERS_GRATUITOS.filter((ticker) => !lista.includes(ticker));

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

export { TICKERS_GRATUITOS, LISTA_INICIAL_DE_TICKERS, tickersParaAdicionar, adicionarTicker, removerTicker };
