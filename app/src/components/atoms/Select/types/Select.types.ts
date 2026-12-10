export type OpcaoSelect = { valor: string; label: string };

export type SelectProps = {
  value: string;
  onChange: (valor: string) => void;
  opcoes: OpcaoSelect[];
  label?: string;
  // Mostra o rótulo acima do campo, como nos demais campos de formulário
  mostrarRotulo?: boolean;
  largura?: string;
  obrigatorio?: boolean;
};
