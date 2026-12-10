import { useEffect, useState, type RefObject } from 'react';

// Tela cheia do navegador aplicada à moldura do gráfico; acompanha também a tecla Esc
const useTelaCheia = (molduraRef: RefObject<HTMLElement | null>) => {
  const [telaCheia, setTelaCheia] = useState(false);

  useEffect(() => {
    const aoMudar = () => setTelaCheia(document.fullscreenElement === molduraRef.current);
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, [molduraRef]);

  const alternarTelaCheia = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void molduraRef.current?.requestFullscreen();
  };

  return { telaCheia, alternarTelaCheia };
};

export { useTelaCheia };
