import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { COR_ALTA, COR_BAIXA, COR_FUNDO } from './lib/constants';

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
    // Tipografia menor em telas pequenas: o Chakra calcula tamanhos em rem, então tudo acompanha a raiz
    html: {
      fontSize: { base: '81.25%', md: '100%' },
    },
    // Barra de rolagem em verde da marca, com cantos arredondados e trilha transparente.
    // Polegar com pelo menos 3:1 contra o fundo nos dois modos.
    '*::-webkit-scrollbar': { width: '10px', height: '10px' },
    '*::-webkit-scrollbar-track': { background: 'transparent' },
    '*::-webkit-scrollbar-corner': { background: 'transparent' },
    '*::-webkit-scrollbar-thumb': {
      background: VERDE_PASTEL[700].value,
      borderRadius: '999px',
      border: '2px solid transparent',
      backgroundClip: 'padding-box',
      _dark: { background: VERDE_PASTEL[600].value },
    },
    '*::-webkit-scrollbar-thumb:hover': {
      background: VERDE_PASTEL[800].value,
      _dark: { background: VERDE_PASTEL[400].value },
    },
  },
  theme: {
    tokens: {
      colors: { pastelGreen: VERDE_PASTEL },
      // Fira Code em todo o site: texto, títulos e números
      fonts: {
        body: { value: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace" },
        heading: { value: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace" },
        mono: { value: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace" },
      },
    },
    semanticTokens: {
      colors: {
        // Ganho e perda: azul e vermelhão, com tom claro no modo escuro. Texto com 4,5:1 e barras com 3:1.
        ganho: {
          fg: { value: { base: COR_ALTA, _dark: '#56B4E9' } },
          solid: { value: { base: COR_ALTA, _dark: '#56B4E9' } },
        },
        perda: {
          fg: { value: { base: COR_BAIXA, _dark: '#E8793A' } },
          solid: { value: { base: COR_BAIXA, _dark: '#E8793A' } },
        },
        // Erro de campo e de formulário: vermelho escuro no claro, para o texto ter 4,5:1
        fg: {
          error: { value: { _light: '{colors.red.700}', _dark: '{colors.red.400}' } },
        },
        pastelGreen: {
          solid: { value: '{colors.pastelGreen.600}' },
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
