import type { OpcaoImportada } from '../../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../../lib/simulador/simulator';

export type BasketOperacaoProps = {
  numero: number;
  opcao: SavedLeg;
  opcoesImportadas: OpcaoImportada[];
  // Vencimentos do seletor: os da brapi (PETR4) ou os da plataforma
  opcoesVencimento: { valor: string; label: string }[];
  // Strikes negociados da série, da brapi; sem eles, o strike é digitado
  strikesDisponiveis?: number[];
  // Ticker da brapi da série, quando ela existe no strike escolhido
  codigoDaBrapi: string | null;
  // Brapi ainda carregando: o código fica vazio, sem mostrar Manual
  codigoCarregando: boolean;
  onAlterar: (parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (opcaoImportada: OpcaoImportada) => void;
};

// Títulos das colunas de operação, na mesma ordem das células de BasketOperacao (como no opcoes.net)
export const COLUNAS_DA_OPERACAO = ['C/V', 'Qtd', 'Tipo', 'Vencimento', 'Strike', 'Código', 'Preço de entrada'];
