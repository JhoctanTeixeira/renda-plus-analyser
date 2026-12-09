import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { COR_FUNDO } from './lib/constants';

// Paleta de destaque em verde pastel: usada por botões principais, seleção, bordas dos cartões e destaques.
// Uso nos componentes: colorPalette="pastelGreen" (botões) ou "pastelGreen.solid" (tokens).
const VERDE_PASTEL = {
  50: { value: '#f3faf6' },
  100: { value: '#e6f5ec' },
  200: { value: '#cdeedb' },
  300: { value: '#b3e5c8' },
  400: { value: '#9fdbb9' },
  500: { value: '#8ccfa9' },
  600: { value: '#5fae85' },
  700: { value: '#3f8a64' },
  800: { value: '#2d6749' },
  900: { value: '#204a35' },
  950: { value: '#142f22' },
};

// Fundo da página: off-white no modo claro e azul-escuro no modo escuro
const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: { base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro },
    },
  },
  theme: {
    tokens: {
      colors: { pastelGreen: VERDE_PASTEL },
    },
    semanticTokens: {
      colors: {
        pastelGreen: {
          solid: { value: { base: '{colors.pastelGreen.300}', _dark: '{colors.pastelGreen.600}' } },
          contrast: { value: { base: '{colors.pastelGreen.950}', _dark: '{colors.pastelGreen.950}' } },
          fg: { value: { base: '{colors.pastelGreen.800}', _dark: '{colors.pastelGreen.200}' } },
          muted: { value: { base: '{colors.pastelGreen.100}', _dark: '{colors.pastelGreen.900}' } },
          subtle: { value: { base: '{colors.pastelGreen.50}', _dark: '{colors.pastelGreen.950}' } },
          emphasized: { value: { base: '{colors.pastelGreen.200}', _dark: '{colors.pastelGreen.800}' } },
          focusRing: { value: { base: '{colors.pastelGreen.500}', _dark: '{colors.pastelGreen.400}' } },
          border: { value: { base: '{colors.pastelGreen.300}', _dark: '{colors.pastelGreen.800}' } },
        },
      },
    },
  },
});

const sistema = createSystem(defaultConfig, config);

export { sistema };
