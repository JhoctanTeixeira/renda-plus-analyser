// Itens do menu, na ordem em que aparecem. Âncoras levam a seções da Home; os demais levam a páginas próprias
const MENU_ITEMS = [
  { caminho: '/#guia', rotulo: 'Guia PUT' },
  { caminho: '/#grafico', rotulo: 'Gráfico' },
  { caminho: '/#simulador', rotulo: 'Simulador' },
  { caminho: '/#calculadora', rotulo: 'Calculadora' },
  { caminho: '/operacoes', rotulo: 'Operações' },
  { caminho: '/operacoes#ganhos', rotulo: 'Ganhos' },
  { caminho: '/projecao', rotulo: 'Projeção' },
] as const;

export { MENU_ITEMS };
