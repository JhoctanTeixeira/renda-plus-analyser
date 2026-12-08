import { Field, Input } from '@chakra-ui/react';

type CampoTextoProps = {
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  obrigatorio?: boolean;
  placeholder?: string;
  modo?: 'decimal' | 'numeric';
};

const CampoTexto = ({ rotulo, valor, onChange, onBlur, obrigatorio = false, placeholder, modo = 'decimal' }: CampoTextoProps) => (
  <Field.Root required={obrigatorio}>
    <Field.Label>
      {rotulo}
      {obrigatorio && <Field.RequiredIndicator />}
    </Field.Label>
    <Input
      value={valor}
      placeholder={placeholder}
      inputMode={modo}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  </Field.Root>
);

export { CampoTexto };
export type { CampoTextoProps };
