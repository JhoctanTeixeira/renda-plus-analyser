import { Field, NativeSelect } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type SelectProps = {
  value: string;
  onChange: (valor: string) => void;
  children: ReactNode;
  rotulo?: string;
  // Mostra o rótulo acima do campo, como nos demais campos de formulário
  mostrarRotulo?: boolean;
  largura?: string;
};

const Select = ({ value, onChange, children, rotulo, mostrarRotulo = false, largura }: SelectProps) => {
  const seletor = (
    <NativeSelect.Root size="sm" width={largura ?? 'auto'}>
      <NativeSelect.Field bg="pastelGreen.subtle" borderColor="pastelGreen.solid"
        aria-label={rotulo}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
  if (!mostrarRotulo || !rotulo) return seletor;
  return (
    <Field.Root>
      <Field.Label>{rotulo}</Field.Label>
      {seletor}
    </Field.Root>
  );
};

export { Select };
export type { SelectProps };
