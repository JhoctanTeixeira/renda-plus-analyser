import { Input } from '@chakra-ui/react';
import { formatInput } from '../../../lib/formatacao/numbers';
import type { NumericInputProps } from './types/NumericInput.types';

// Campo de número em texto: aceita vírgula e ponto como digitado e formata ao sair do campo
const NumericInput = ({ valor, onMudar, casas, moeda = false, placeholder, nomeAcessivel, largura }: NumericInputProps) => (
  <Input bg="pastelGreen.subtle" borderColor="pastelGreen.solid"
    size="sm"
    inputMode="decimal"
    value={valor}
    placeholder={placeholder}
    aria-label={nomeAcessivel}
    width={largura}
    onChange={(e) => onMudar(e.target.value)}
    onBlur={() => {
      if (valor.trim() !== '') onMudar(formatInput(valor, casas, moeda));
    }}
  />
);

export { NumericInput };

export type { NumericInputProps } from './types/NumericInput.types';
