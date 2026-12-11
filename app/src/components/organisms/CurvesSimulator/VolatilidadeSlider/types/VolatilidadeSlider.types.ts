export type VolatilidadeSliderProps = {
  // Volatilidade escolhida em percentual, salva na tela
  valor: number;
  onSoltar: (pct: number) => void;
};
