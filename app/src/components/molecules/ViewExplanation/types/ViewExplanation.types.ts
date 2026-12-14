export type VisaoSimulador = '2d' | '3d' | 'basket' | 'precoVol';

export type ViewExplanationProps = {
  // Visão escolhida no seletor; null quando nenhuma foi escolhida
  visao: VisaoSimulador | null;
};
