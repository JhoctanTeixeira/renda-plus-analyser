import type { OpcaoImportada } from '../../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../../lib/simulador/simulator';

export type BasketOperacaoProps = {
  numero: number;
  opcao: SavedLeg;
  opcoesImportadas: OpcaoImportada[];
  onAlterar: (parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (opcaoImportada: OpcaoImportada) => void;
};

// Títulos das colunas de operação, na ordem das células de BasketOperacao
export const COLUNAS_DA_OPERACAO = ['Código', 'C/V', 'Qtd', 'Tipo', 'Vencimento', 'Strike', 'Preço de entrada', 'Vol. digitada (%)'];
