import type { IconType } from 'react-icons';
import { LuBookOpen, LuChartCandlestick, LuHouse, LuLayoutGrid, LuListChecks, LuTable, LuWallet } from 'react-icons/lu';

// Ícone de cada página do menu, pelo caminho (a lista de páginas fica em lib/navegacao)
const ICONES_DO_MENU: Record<string, IconType> = {
  '/guia': LuBookOpen,
  '/': LuHouse,
  '/operacoes': LuListChecks,
  '/opcoes': LuTable,
  '/grade': LuLayoutGrid,
  '/projecao': LuWallet,
};

const ICONE_PADRAO: IconType = LuChartCandlestick;

export { ICONES_DO_MENU, ICONE_PADRAO };
