import { useEffect, useMemo, useState } from 'react';
import { aplicarModo, lerModo, salvarModo, type Modo } from '../../../lib/tema/colorMode';

// Modo claro ou escuro: lê o salvo, aplica no documento e guarda a escolha
const useTema = () => {
  const [modo, setModo] = useState<Modo>(() => lerModo());

  useEffect(() => {
    aplicarModo(modo);
    salvarModo(modo);
  }, [modo]);

  return useMemo(
    () => ({ modo, alternar: () => setModo((m) => (m === 'escuro' ? 'claro' : 'escuro')) }),
    [modo],
  );
};

export { useTema };
