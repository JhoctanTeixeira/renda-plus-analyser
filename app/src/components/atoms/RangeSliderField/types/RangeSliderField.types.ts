export type RangeSliderFieldProps = {
  // Faixa escolhida: [inferior, superior]
  valor: [number, number];
  onMudar: (valor: [number, number]) => void;
  min: number;
  max: number;
  step: number;
  label: string;
  // Texto mostrado para cada limite (ex.: strike em R$)
  formatar: (valor: number) => string;
  desabilitado?: boolean;
  largura?: string;
};
