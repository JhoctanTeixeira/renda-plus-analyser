import { Field } from '@chakra-ui/react';
import { NumericInput } from '../NumericInput/NumericInput';

type NumberFieldProps = {
  rotulo: string;
  valor: string;
  onMudar: (texto: string) => void;
  casas: number;
  moeda?: boolean;
  placeholder?: string;
  obrigatorio?: boolean;
};

// Campo numérico com rótulo acima, formatado ao sair (ex.: "5.000,00" ou "R$ 5.000,00")
const NumberField = ({ rotulo, valor, onMudar, casas, moeda = false, placeholder, obrigatorio = false }: NumberFieldProps) => (
  <Field.Root required={obrigatorio}>
    <Field.Label>
      {rotulo}
      {obrigatorio && <Field.RequiredIndicator />}
    </Field.Label>
    <NumericInput valor={valor} onMudar={onMudar} casas={casas} moeda={moeda} placeholder={placeholder} />
  </Field.Root>
);

export { NumberField };
export type { NumberFieldProps };
