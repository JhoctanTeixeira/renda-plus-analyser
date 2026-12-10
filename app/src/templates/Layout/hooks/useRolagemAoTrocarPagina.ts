import { useEffect } from 'react';

// Ao trocar de página, volta ao topo; ao ir para uma âncora da Home, rola até a seção
const useRolagemAoTrocarPagina = (pathname: string, hash: string) => {
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView();
        return;
      }
      window.scrollTo({ top: 0 });
    }, 0);
    return () => window.clearTimeout(id);
  }, [pathname, hash]);
};

export { useRolagemAoTrocarPagina };
