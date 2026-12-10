import { createContext } from 'react';
import type { PriceHistory } from './brapi';
import type { Cotacao } from './quote';
import type { OpcaoImportada } from './planilhaOpcoes';

// Estado global de mercado: ticker consultado, cotação, histórico e taxa base de juros
type ValorMercado = {
  ticker: string;
  setTicker: (ticker: string) => void;
  buscar: () => void;
  simbolo: string;
  historico: { dados: PriceHistory[] | null; carregando: boolean; erro: string | null };
  cotacao: Cotacao | null;
  taxaBase: string;
  setTaxaBase: (taxa: string) => void;
  opcoes: OpcaoImportada[];
  setOpcoes: (opcoes: OpcaoImportada[]) => void;
};

const VALOR_INICIAL: ValorMercado = {
  ticker: '',
  setTicker: () => {},
  buscar: () => {},
  simbolo: '',
  historico: { dados: null, carregando: false, erro: null },
  cotacao: null,
  taxaBase: '',
  setTaxaBase: () => {},
  opcoes: [],
  setOpcoes: () => {},
};

const ContextoMercado = createContext<ValorMercado>(VALOR_INICIAL);

export { ContextoMercado };
export type { ValorMercado };
