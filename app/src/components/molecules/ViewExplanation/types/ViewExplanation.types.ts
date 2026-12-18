export type VisaoSimulador = '2d' | 'trava';

export type ViewExplanationProps = {
  // Visão escolhida no seletor; null quando nenhuma foi escolhida
  visao: VisaoSimulador | null;
};
