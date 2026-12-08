import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ContextoModoApp } from '../lib/modoContexto';
import { aplicarModo, lerModo, salvarModo, type Modo } from '../lib/modo';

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

  return <ContextoModoApp.Provider value={valor}>{children}</ContextoModoApp.Provider>;
};

export { TemaProvider };
