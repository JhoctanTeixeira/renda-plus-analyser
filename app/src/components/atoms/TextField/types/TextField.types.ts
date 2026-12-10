export type TextFieldProps = {
  label: string;
  valor: string;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  onEnter?: () => void;
  obrigatorio?: boolean;
  placeholder?: string;
  modo?: 'decimal' | 'numeric' | 'text';
};
