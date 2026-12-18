import type { LinhaDaCesta, TotaisDaCesta } from '../../../../lib/simulador/linhaDaCesta';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../lib/simulador/simulator';

export type BasketSimulatorProps = {
  // Mostra ou oculta a área de gráfico, controlada pelo checkbox ao lado dos grupos da tabela
  mostrarGrafico: boolean;
  onMostrarGrafico: (mostrar: boolean) => void;
  pernas: SavedLeg[];
  linhas: LinhaDaCesta[];
  totais: TotaisDaCesta;
  opcoes: OpcaoImportada[];
  // Resumo da última planilha usada ou aviso de strike fora da planilha
  mensagem: string;
  onAlterar: (indice: number, parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (indice: number, opcao: OpcaoImportada) => void;
  onAdicionar: () => void;
  // Remove a opção pelo índice e também a volatilidade dela nas curvas
  onRemover: (indice: number) => void;
};
