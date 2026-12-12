// Endereço da logo de um ticker no servidor de ícones da brapi: basta trocar o código (ex.: PETR4 → PETR4.svg)
const urlLogoDoTicker = (ticker: string): string => `https://icons.brapi.dev/icons/${encodeURIComponent(ticker.trim().toUpperCase())}.svg`;

export { urlLogoDoTicker };
