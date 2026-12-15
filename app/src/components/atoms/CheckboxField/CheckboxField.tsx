import { Checkbox } from '@chakra-ui/react';
import { InfoTooltip } from '../InfoTooltip/InfoTooltip';
import type { CheckboxFieldProps } from './types/CheckboxField.types';

// Caixa de marcação com o rótulo ao lado (ou só o nome acessível, quando não há rótulo visível)
const CheckboxField = ({ marcado, onMudar, label, nomeAcessivel, desabilitado = false, truncar = false }: CheckboxFieldProps) => {
  const rotulo = <Checkbox.Label truncate={truncar} minW={0}>{label}</Checkbox.Label>;
  return (
    <Checkbox.Root checked={marcado} disabled={desabilitado} onCheckedChange={(d) => onMudar(d.checked === true)} size="sm" minW={0} maxW="100%">
      <Checkbox.HiddenInput aria-label={nomeAcessivel} />
      <Checkbox.Control flexShrink={0} />
      {label && (truncar ? <InfoTooltip texto={label} sublinhado={false}>{rotulo}</InfoTooltip> : rotulo)}
    </Checkbox.Root>
  );
};

export { CheckboxField };

export type { CheckboxFieldProps } from './types/CheckboxField.types';
