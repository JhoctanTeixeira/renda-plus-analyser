import { useEffect, useState } from 'react';

// Celular ou tablet na horizontal: acompanha a rotação da tela
const useOrientacao = () => {
  const [paisagem, setPaisagem] = useState(() => typeof window !== 'undefined' && window.matchMedia('(orientation: landscape)').matches);

  useEffect(() => {
    const consulta = window.matchMedia('(orientation: landscape)');
    const aoMudar = () => setPaisagem(consulta.matches);
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
  }, []);

  return paisagem;
};

export { useOrientacao };
