import { useEffect, useState, type RefObject } from 'react';

// Diz se o conteúdo é mais largo que a caixa. Acompanha redimensionamentos da tela e mudanças nas linhas da tabela.
const useTemRolagem = (ref: RefObject<HTMLElement | null>) => {
  const [temRolagem, setTemRolagem] = useState(false);

  useEffect(() => {
    const caixa = ref.current;
    if (!caixa) return;
    const medir = () => setTemRolagem(caixa.scrollWidth > caixa.clientWidth + 1);
    medir();
    // Sem ResizeObserver (ex.: ambiente de teste), a tabela fica sem a dica, mas continua rolando
    if (typeof ResizeObserver === 'undefined') return;
    const observador = new ResizeObserver(medir);
    observador.observe(caixa);
    if (caixa.firstElementChild) observador.observe(caixa.firstElementChild);
    return () => observador.disconnect();
  }, [ref]);

  return temRolagem;
};

export { useTemRolagem };
