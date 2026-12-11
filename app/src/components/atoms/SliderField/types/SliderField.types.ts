export type SliderFieldProps = {
  valor: number;
  onMudar: (valor: number) => void;
  // Chamado só quando o usuário solta o marcador
  onSoltar?: (valor: number) => void;
  min: number;
  max: number;
  step: number;
  label: string;
  largura?: string;
};
