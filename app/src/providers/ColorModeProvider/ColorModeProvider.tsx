import { ThemeProvider } from 'next-themes';
import type { ColorModeProviderProps } from './types/ColorModeProvider.types';

// Modo de cor (escuro por padrão) aplicado como classe "dark" na raiz, que os tokens do Chakra usam
// A chave é nova: a preferência antiga, salva em "renda-plus-modo", não é mais lida
const ColorModeProvider = ({ children }: ColorModeProviderProps) => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="renda-plus-tema" disableTransitionOnChange>
    {children}
  </ThemeProvider>
);

export { ColorModeProvider };

export type { ColorModeProviderProps } from './types/ColorModeProvider.types';
