import type { OpcaoImportada } from '../../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../../lib/simulador/simulator';

export type BasketLegProps = {
  numero: number;
  opcao: SavedLeg;
  opcoesImportadas: OpcaoImportada[];
  resultadoHoje: number;
  onAlterar: (parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (opcaoImportada: OpcaoImportada) => void;
  // Sem remoção, a perna é fixa (como nas pernas da trava)
  onRemover?: () => void;
  // Título do cartão; sem ele, mostra "Opção" com o número
  titulo?: string;
};
