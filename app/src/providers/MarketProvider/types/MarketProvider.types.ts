// Validade no cache: a cotação é consultada a cada minuto no pregão (ver lib/mercado/pregao);
// o histórico diário quase não muda, então fica guardado por um dia
// Configuração inicial e validade do cache das consultas de mercado
export const TICKER_INICIAL = 'PETR4';
export const TAXA_BASE_INICIAL = '13,75';
// Taxa base digitada pelo usuário; vazia quer dizer que vale a Selic consultada
export const CHAVE_TAXA_BASE = 'renda-plus-taxa-base-v1';
export const VALIDADE_COTACAO_MS = 60_000;
export const VALIDADE_HISTORICO_MS = 24 * 60 * 60_000;
// A PTAX muda uma vez por dia útil, então o dólar é consultado no máximo a cada hora
export const VALIDADE_DOLAR_MS = 60 * 60_000;
