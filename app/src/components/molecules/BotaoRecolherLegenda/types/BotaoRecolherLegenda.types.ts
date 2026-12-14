export type BotaoRecolherLegendaProps = {
  // Quando true, a legenda está recolhida e só o botão aparece
  recolhida: boolean;
  // Quantas linhas a legenda tem (indicadores e bandas ligados), mostrado ao lado da seta
  quantidade: number;
  onAlternar: () => void;
};
