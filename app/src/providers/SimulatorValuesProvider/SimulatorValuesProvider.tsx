import { ContextoValoresSimulacao } from '../../lib/simulador/valoresSimulacao';
import type { SimulatorValuesProviderProps } from './types/SimulatorValuesProvider.types';
import { useValoresSimulacao } from './hooks/useValoresSimulacao';

const SimulatorValuesProvider = ({ children }: SimulatorValuesProviderProps) => {
  const valor = useValoresSimulacao();

  return <ContextoValoresSimulacao.Provider value={valor}>{children}</ContextoValoresSimulacao.Provider>;
};

export { SimulatorValuesProvider };

export type { SimulatorValuesProviderProps } from './types/SimulatorValuesProvider.types';
