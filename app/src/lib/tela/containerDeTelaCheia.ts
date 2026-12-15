import type { RefObject } from 'react';

// Onde abrir painéis e listas de um controle: em tela cheia, dentro do elemento em tela cheia (o navegador só mostra esse elemento); senão, no corpo da página
const containerDeTelaCheia = (dentroDaTelaCheia: boolean): RefObject<HTMLElement> | undefined =>
  dentroDaTelaCheia && document.fullscreenElement instanceof HTMLElement ? { current: document.fullscreenElement } : undefined;

export { containerDeTelaCheia };
