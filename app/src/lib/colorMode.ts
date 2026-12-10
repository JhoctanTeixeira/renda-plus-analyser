// Modo de cor: claro (off-white) ou escuro. O escuro é o padrão.
type Modo = 'claro' | 'escuro';

const DEFAULT_COLOR_MODE: Modo = 'escuro';
const COLOR_MODE_STORAGE_KEY = 'renda-plus-modo';

const lerModo = (): Modo => {
  try {
    const salvo = localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    return salvo === 'claro' || salvo === 'escuro' ? salvo : DEFAULT_COLOR_MODE;
  } catch {
    return DEFAULT_COLOR_MODE;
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
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, modo);
  } catch {
    // sem armazenamento: vale só nesta visita
  }
};

export { lerModo, aplicarModo, salvarModo };
export type { Modo };
