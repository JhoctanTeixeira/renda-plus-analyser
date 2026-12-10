import { useEffect, useState } from 'react';

// Data e hora atuais, atualizadas a cada intervalo (padrão de 1 segundo)
const useAgora = (intervaloMs = 1000): Date => {
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setAgora(new Date()), intervaloMs);
    return () => window.clearInterval(t);
  }, [intervaloMs]);

  return agora;
};

export { useAgora };
