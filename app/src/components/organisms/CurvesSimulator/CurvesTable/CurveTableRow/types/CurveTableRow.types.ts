import type { SavedCurve, SimulatorMode } from '../../../../../../lib/simulador/curvas';

export type CurveTableRowProps = {
  numero: number;
  curva: SavedCurve;
  modo: SimulatorMode;
  rotulosDasOpcoes: string[];
  onAlterar: (parcial: Partial<SavedCurve>) => void;
  onAlterarVol: (opcao: number, texto: string) => void;
  onRemover: () => void;
};
