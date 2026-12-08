import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { COR_FUNDO } from './lib/constants';

// Fundo da página: off-white no modo claro e azul-escuro no modo escuro
const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: { base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro },
    },
  },
});

const sistema = createSystem(defaultConfig, config);

export { sistema };
