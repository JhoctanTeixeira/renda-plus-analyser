import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { COR_ALTA, COR_BAIXA, COR_FUNDO } from './lib/constants';
import { comAlpha } from './lib/graficos/cores';

// Paleta de destaque em azul-petróleo (nome do token mantido como pastelGreen): botões principais, seleção, bordas dos cartões e destaques.
// Uso nos componentes: colorPalette="pastelGreen" (botões) ou "pastelGreen.solid" (tokens).
const VERDE_PASTEL = {
  50: { value: '#f2f9fa' },
  100: { value: '#e4f2f4' },
  200: { value: '#c9e5e9' },
  300: { value: '#a8d5dc' },
  400: { value: '#84c3cd' },
  500: { value: '#60b1be' },
  600: { value: '#4499a7' },
  700: { value: '#377b86' },
  800: { value: '#2b6169' },
  900: { value: '#214950' },
  950: { value: '#163236' },
};

// Fundo da página: off-white no modo claro e azul-escuro no modo escuro
const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: { base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro },
    },
    // Tipografia menor até 1024 px: o Chakra calcula tamanhos em rem, então tudo acompanha a raiz.
    // O corte fica em lg para o celular na horizontal (até ~932 px) usar a mesma escala da vertical.
    html: {
      fontSize: { base: '81.25%', lg: '100%' },
    },
    // Barra de rolagem na cor da marca, com cantos arredondados e trilha transparente.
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
    // Pisca da faixa de cotação quando o preço muda: azul para alta e vermelhão para baixa (texto da variação continua visível)
    keyframes: {
      pulsoAlta: { '0%': { backgroundColor: comAlpha(COR_ALTA, 0.25) }, '100%': { backgroundColor: 'transparent' } },
      pulsoBaixa: { '0%': { backgroundColor: comAlpha(COR_BAIXA, 0.25) }, '100%': { backgroundColor: 'transparent' } },
      // Ícone do pregão aberto: pisca suave, com o verde em destaque
      pulsoPregao: { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.35 } },
      // Valor recalculado em tabela: pisca em verde uma vez, sem indicar alta ou baixa
      pulsoVerde: { '0%': { backgroundColor: comAlpha(VERDE_PASTEL[500].value, 0.35) }, '100%': { backgroundColor: 'transparent' } },
    },
    tokens: {
      colors: { pastelGreen: VERDE_PASTEL },
      // Brilho verde ao redor dos cartões no celular, para separar um do outro
      // Fira Code em todo o site: texto, títulos e números
      fonts: {
        body: { value: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace" },
        heading: { value: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace" },
        mono: { value: "'Fira Code Variable', 'Fira Code', ui-monospace, monospace" },
      },
    },
    semanticTokens: {
      // Brilho verde dos cartões e da barra de baixo: mais suave no claro, mais forte no escuro
      shadows: {
        brilhoVerde: {
          value: {
            base: `0 0 16px 0 ${comAlpha(VERDE_PASTEL[700].value, 0.22)}`,
            _dark: `0 0 16px 0 ${comAlpha(VERDE_PASTEL[700].value, 0.45)}`,
          },
        },
      },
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
          solid: { value: '{colors.pastelGreen.700}' },
          contrast: { value: '{colors.white}' },
          fg: { value: { base: '{colors.pastelGreen.800}', _dark: '{colors.pastelGreen.200}' } },
          muted: { value: { base: '{colors.pastelGreen.100}', _dark: '{colors.pastelGreen.900}' } },
          subtle: { value: { base: '{colors.pastelGreen.50}', _dark: '{colors.pastelGreen.950}' } },
          emphasized: { value: { base: '{colors.pastelGreen.200}', _dark: '{colors.pastelGreen.800}' } },
          focusRing: { value: { base: '{colors.pastelGreen.700}', _dark: '{colors.pastelGreen.400}' } },
          border: { value: { base: '{colors.pastelGreen.300}', _dark: '{colors.pastelGreen.800}' } },
        },
      },
    },
  },
});

const sistema = createSystem(defaultConfig, config);

export { sistema };
