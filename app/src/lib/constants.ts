// Cores do projeto. Componentes não escrevem hex: usam os tokens do Chakra ou estas constantes.
const COR_FUNDO = { claro: '#FAF8F3', escuro: '#0f1117' } as const; // claro = off-white
const COR_GRAFICO = {
  claro: { texto: '#4a4f5c', grade: '#e2dfd6', linhaZero: '#8a8f9c' },
  escuro: { texto: '#9aa3b5', grade: '#2a3042', linhaZero: '#9aa3b5' },
} as const;
const COR_ALTA = '#089981';
const COR_BAIXA = '#f23645';
const COR_MEDIA = '#2962ff';

export { COR_FUNDO, COR_GRAFICO, COR_ALTA, COR_BAIXA, COR_MEDIA };
