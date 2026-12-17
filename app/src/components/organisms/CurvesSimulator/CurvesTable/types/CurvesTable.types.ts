import type { SavedCurve, SimulatorMode } from '../../../../../lib/simulador/curvas';

export type CurvesTableProps = {
  curvas: SavedCurve[];
  // Ticker de cada opção da cesta (ou "Opção n"), uma coluna de volatilidade por opção
  rotulosDasOpcoes: string[];
  modo: SimulatorMode;
  onAlterar: (indice: number, parcial: Partial<SavedCurve>) => void;
  onAlterarVol: (indice: number, opcao: number, texto: string) => void;
  onRemover: (indice: number) => void;
};
