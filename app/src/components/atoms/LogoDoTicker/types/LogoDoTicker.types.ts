// Ticker cuja logo será mostrada
// Tamanho da logo: md no celular e na lista de tickers; sm na faixa de cotação do desktop, junto do texto xs
export type LogoDoTickerProps = {
  ticker: string;
  tamanho?: 'sm' | 'md';
};
