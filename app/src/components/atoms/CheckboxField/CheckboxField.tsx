import { Checkbox } from '@chakra-ui/react';

type CheckboxFieldProps = {
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  label?: string;
  nomeAcessivel: string;
};

// Caixa de marcação com o rótulo ao lado (ou só o nome acessível, quando não há rótulo visível)
const CheckboxField = ({ marcado, onMudar, label, nomeAcessivel }: CheckboxFieldProps) => (
  <Checkbox.Root
    checked={marcado}
    onCheckedChange={(d) => onMudar(d.checked === true)}
    size="sm"
  >
    <Checkbox.HiddenInput aria-label={nomeAcessivel} />
    <Checkbox.Control />
    {label && <Checkbox.Label>{label}</Checkbox.Label>}
  </Checkbox.Root>
);

export { CheckboxField };
export type { CheckboxFieldProps };
