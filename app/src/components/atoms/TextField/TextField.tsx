import { Field, Input } from '@chakra-ui/react';
import type { TextFieldProps } from './types/TextField.types';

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

export type { TextFieldProps } from './types/TextField.types';
