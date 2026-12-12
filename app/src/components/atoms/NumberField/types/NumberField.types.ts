export type NumberFieldProps = {
  label: string;
  valor: string;
  onMudar: (texto: string) => void;
  casas: number;
  moeda?: boolean;
  placeholder?: string;
  obrigatorio?: boolean;
  // Texto de ajuda: aparece num ícone de informação ao lado do rótulo
  ajuda?: string;
  // Tamanho do rótulo acima do campo (padrão: sm)
  tamanhoRotulo?: 'xs' | 'sm';
};
