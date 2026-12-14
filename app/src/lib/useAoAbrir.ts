import { useEffect, useRef } from 'react';

// Chama `aoAbrir` uma vez a cada abertura do diálogo, para que o rascunho comece dos valores salvos
export const useAoAbrir = (aberto: boolean, aoAbrir: () => void) => {
  const estavaAberto = useRef(false);
  useEffect(() => {
    if (aberto && !estavaAberto.current) aoAbrir();
    estavaAberto.current = aberto;
  });
};
