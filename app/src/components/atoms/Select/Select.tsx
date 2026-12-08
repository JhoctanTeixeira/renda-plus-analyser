import { NativeSelect } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type SelectProps = {
  value: string;
  onChange: (valor: string) => void;
  children: ReactNode;
  rotulo?: string;
  largura?: string;
};

const Select = ({ value, onChange, children, rotulo, largura }: SelectProps) => (
  <NativeSelect.Root size="sm" width={largura ?? 'auto'}>
    <NativeSelect.Field
      aria-label={rotulo}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {children}
    </NativeSelect.Field>
    <NativeSelect.Indicator />
  </NativeSelect.Root>
);

export { Select };
