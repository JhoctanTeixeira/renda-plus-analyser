import { Field, Input } from '@chakra-ui/react';

type TextFieldProps = {
  label: string;
  valor: string;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  onEnter?: () => void;
  obrigatorio?: boolean;
  placeholder?: string;
  modo?: 'decimal' | 'numeric' | 'text';
};

// Campo de texto com rótulo acima, no mesmo estilo de todos os campos do site
const TextField = ({
  label,
  valor,
  onChange,
  onBlur,
  onEnter,
  obrigatorio = false,
  placeholder,
  modo = 'decimal',
}: TextFieldProps) => (
  <Field.Root required={obrigatorio}>
    <Field.Label>
      {label}
      {obrigatorio && <Field.RequiredIndicator />}
    </Field.Label>
    <Input bg="pastelGreen.subtle" borderColor="pastelGreen.solid"
      size="sm"
      value={valor}
      placeholder={placeholder}
      inputMode={modo}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onEnter?.();
      }}
    />
  </Field.Root>
);

export { TextField };
export type { TextFieldProps };
