import type { OpcaoImportada } from '../../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../../lib/simulador/simulator';
import type { LinhaDaCesta, NegocioDaOpcao } from '../../../../../lib/simulador/linhaDaCesta';

export type BasketRowProps = {
  numero: number;
  opcao: SavedLeg;
  opcoesImportadas: OpcaoImportada[];
  linha: LinhaDaCesta;
  negocio: NegocioDaOpcao | null;
  onAlterar: (parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (opcaoImportada: OpcaoImportada) => void;
  onRemover: () => void;
};
