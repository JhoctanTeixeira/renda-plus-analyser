import { useTheme } from 'next-themes';

// Modo de cor do site: claro (off-white) ou escuro, que é o padrão
type Modo = 'claro' | 'escuro';

// Lê o modo do next-themes e alterna entre claro e escuro
const useColorMode = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const modo: Modo = resolvedTheme === 'light' ? 'claro' : 'escuro';
  const alternar = () => setTheme(modo === 'escuro' ? 'light' : 'dark');

  return { modo, alternar };
};

export { useColorMode };
export type { Modo };
