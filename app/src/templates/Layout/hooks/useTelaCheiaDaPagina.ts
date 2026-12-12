import { useEffect, useState } from 'react';

// Tela cheia do navegador para a página inteira (usada no celular). Acompanha também a tecla Esc e a saída pelo sistema.
// Onde o navegador não oferece tela cheia (como o Safari do iPhone, fora de vídeos), `suportada` fica falso e o botão some.
const useTelaCheiaDaPagina = () => {
  const [telaCheia, setTelaCheia] = useState(false);
  const suportada = typeof document.documentElement.requestFullscreen === 'function' && document.fullscreenEnabled;

  useEffect(() => {
    const aoMudar = () => setTelaCheia(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const alternarTelaCheia = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
  };

  return { telaCheia, suportada, alternarTelaCheia };
};

export { useTelaCheiaDaPagina };
