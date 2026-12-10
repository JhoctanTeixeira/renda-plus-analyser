export type SliderFieldProps = {
  valor: number;
  onMudar: (valor: number) => void;
  min: number;
  max: number;
  step: number;
  label: string;
  largura?: string;
};
