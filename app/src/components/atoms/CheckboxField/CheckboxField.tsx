import { Checkbox } from '@chakra-ui/react';
import type { CheckboxFieldProps } from './types/CheckboxField.types';

// Caixa de marcação com o rótulo ao lado (ou só o nome acessível, quando não há rótulo visível)
const CheckboxField = ({ marcado, onMudar, label, nomeAcessivel, desabilitado = false }: CheckboxFieldProps) => (
  <Checkbox.Root checked={marcado} disabled={desabilitado} onCheckedChange={(d) => onMudar(d.checked === true)} size="sm">
    <Checkbox.HiddenInput aria-label={nomeAcessivel} />
    <Checkbox.Control />
    {label && <Checkbox.Label>{label}</Checkbox.Label>}
  </Checkbox.Root>
);

export { CheckboxField };

export type { CheckboxFieldProps } from './types/CheckboxField.types';
