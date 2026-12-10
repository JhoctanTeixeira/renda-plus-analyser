import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ColorModeContext } from '../lib/colorModeContext';
import { aplicarModo, lerModo, salvarModo, type Modo } from '../lib/colorMode';

type TemaProviderProps = { children: ReactNode };

// Guarda o modo escolhido, aplica no documento e disponibiliza para os componentes
const TemaProvider = ({ children }: TemaProviderProps) => {
  const [modo, setModo] = useState<Modo>(() => lerModo());

  useEffect(() => {
    aplicarModo(modo);
    salvarModo(modo);
  }, [modo]);

  const valor = useMemo(
    () => ({ modo, alternar: () => setModo((m) => (m === 'escuro' ? 'claro' : 'escuro')) }),
    [modo],
  );

  return <ColorModeContext.Provider value={valor}>{children}</ColorModeContext.Provider>;
};

export { TemaProvider };
