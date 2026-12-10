import { ThemeProvider } from 'next-themes';
import type { TemaProviderProps } from './types/TemaProvider.types';

// Modo de cor (escuro por padrão) aplicado como classe "dark" na raiz, que os tokens do Chakra usam
// A chave é nova: a preferência antiga, salva em "renda-plus-modo", não é mais lida
const TemaProvider = ({ children }: TemaProviderProps) => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="renda-plus-tema" disableTransitionOnChange>
    {children}
  </ThemeProvider>
);

export { TemaProvider };

export type { TemaProviderProps } from './types/TemaProvider.types';
