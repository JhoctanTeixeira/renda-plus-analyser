import type { OpcaoSelect } from '../../Select/types/Select.types';

export type ComboboxProps = {
  value: string;
  onChange: (valor: string) => void;
  opcoes: OpcaoSelect[];
  label: string;
  // Mostra o rótulo acima do campo, como nos demais campos de formulário
  mostrarRotulo?: boolean;
  largura?: string;
  obrigatorio?: boolean;
  placeholder?: string;
};
