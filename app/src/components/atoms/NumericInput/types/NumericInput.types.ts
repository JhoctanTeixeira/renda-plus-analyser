export type NumericInputProps = {
  valor: string;
  onMudar: (texto: string) => void;
  casas: number;
  moeda?: boolean;
  placeholder?: string;
  nomeAcessivel?: string;
  largura?: string;
};
