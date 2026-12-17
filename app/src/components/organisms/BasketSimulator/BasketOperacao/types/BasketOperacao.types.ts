import type { OpcaoImportada } from '../../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../../lib/simulador/simulator';

export type BasketOperacaoProps = {
  numero: number;
  opcao: SavedLeg;
  opcoesImportadas: OpcaoImportada[];
  onAlterar: (parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (opcaoImportada: OpcaoImportada) => void;
};

// Títulos das colunas de operação, na mesma ordem das células de BasketOperacao (como no opcoes.net)
export const COLUNAS_DA_OPERACAO = ['C/V', 'Qtd', 'Tipo', 'Vencimento', 'Strike', 'Código', 'Preço de entrada', 'Vol. digitada (%)'];
