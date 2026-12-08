// Modo de cor: claro (off-white) ou escuro. O escuro é o padrão.
type Modo = 'claro' | 'escuro';

const MODO_PADRAO: Modo = 'escuro';
const CHAVE_MODO = 'renda-plus-modo';

const lerModo = (): Modo => {
  try {
    const salvo = localStorage.getItem(CHAVE_MODO);
    return salvo === 'claro' || salvo === 'escuro' ? salvo : MODO_PADRAO;
  } catch {
    return MODO_PADRAO;
  }
};

// O Chakra usa a classe "dark" no elemento raiz para os tokens do modo escuro
const aplicarModo = (modo: Modo) => {
  const raiz = document.documentElement;
  raiz.classList.toggle('dark', modo === 'escuro');
  raiz.classList.toggle('light', modo === 'claro');
  raiz.style.colorScheme = modo === 'escuro' ? 'dark' : 'light';
};

const salvarModo = (modo: Modo) => {
  try {
    localStorage.setItem(CHAVE_MODO, modo);
  } catch {
    // sem armazenamento: vale só nesta visita
  }
};

export { lerModo, aplicarModo, salvarModo, MODO_PADRAO };
export type { Modo };
