import { ColorModeContext } from '../../lib/tema/colorModeContext';
import type { TemaProviderProps } from './types/TemaProvider.types';
import { useTema } from './hooks/useTema';

const TemaProvider = ({ children }: TemaProviderProps) => {
  const valor = useTema();

  return <ColorModeContext.Provider value={valor}>{children}</ColorModeContext.Provider>;
};

export { TemaProvider };

export type { TemaProviderProps } from './types/TemaProvider.types';
