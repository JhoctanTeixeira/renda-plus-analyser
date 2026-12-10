import type { OpcaoImportada } from '../../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../../lib/simulador/simulator';

export type BasketLegProps = {
  numero: number;
  opcao: SavedLeg;
  opcoesImportadas: OpcaoImportada[];
  resultadoHoje: number;
  onAlterar: (parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (opcaoImportada: OpcaoImportada) => void;
  onRemover: () => void;
};
