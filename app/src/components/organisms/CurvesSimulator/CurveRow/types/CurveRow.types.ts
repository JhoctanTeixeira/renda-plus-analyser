import type { SavedCurve, SimulatorMode } from '../../../../../lib/simulador/curvas';

export type CurveRowProps = {
  numero: number;
  curva: SavedCurve;
  modo: SimulatorMode;
  onAlterar: (parcial: Partial<SavedCurve>) => void;
  onRemover: () => void;
};
