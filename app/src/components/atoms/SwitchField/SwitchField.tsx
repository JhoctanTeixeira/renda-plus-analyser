import { Switch } from '@chakra-ui/react';
import type { SwitchFieldProps } from './types/SwitchField.types';

// Interruptor com o rótulo ao lado, para ligar e desligar uma parte da tela
const SwitchField = ({ marcado, onMudar, label, nomeAcessivel }: SwitchFieldProps) => (
  <Switch.Root checked={marcado} onCheckedChange={(d) => onMudar(d.checked === true)} size="sm" minW={0} cursor="pointer">
    <Switch.HiddenInput aria-label={nomeAcessivel} />
    <Switch.Control flexShrink={0}>
      <Switch.Thumb />
    </Switch.Control>
    <Switch.Label>{label}</Switch.Label>
  </Switch.Root>
);

export { SwitchField };
