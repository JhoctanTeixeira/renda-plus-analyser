import { ContextoValoresSimulacao } from '../../lib/simulador/valoresSimulacao';
import type { ValoresSimulacaoProviderProps } from './types/ValoresSimulacaoProvider.types';
import { useValoresSimulacao } from './hooks/useValoresSimulacao';

const ValoresSimulacaoProvider = ({ children }: ValoresSimulacaoProviderProps) => {
  const valor = useValoresSimulacao();

  return <ContextoValoresSimulacao.Provider value={valor}>{children}</ContextoValoresSimulacao.Provider>;
};

export { ValoresSimulacaoProvider };

export type { ValoresSimulacaoProviderProps } from './types/ValoresSimulacaoProvider.types';
