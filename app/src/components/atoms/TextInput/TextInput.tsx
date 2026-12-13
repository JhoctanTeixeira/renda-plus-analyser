import { Input } from '@chakra-ui/react';
import type { TextInputProps } from './types/TextInput.types';

// Campo de texto sem rótulo visível, para células de tabela (o nome acessível vai no aria-label)
const TextInput = ({ valor, onMudar, nomeAcessivel, largura, placeholder }: TextInputProps) => (
  <Input
    bg="pastelGreen.subtle"
    borderColor="pastelGreen.solid"
    size="sm"
    width={largura}
    value={valor}
    placeholder={placeholder}
    aria-label={nomeAcessivel}
    onChange={(e) => onMudar(e.target.value)}
  />
);

export { TextInput };

export type { TextInputProps } from './types/TextInput.types';
