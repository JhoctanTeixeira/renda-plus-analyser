import { Input } from '@chakra-ui/react';
import type { ColorInputProps } from './types/ColorInput.types';

// Seletor de cor do navegador, sem rótulo visível (o nome acessível vai no aria-label)
const ColorInput = ({ valor, onMudar, nomeAcessivel }: ColorInputProps) => (
  <Input type="color" size="sm" w="40px" h="28px" p={0} value={valor} aria-label={nomeAcessivel} onChange={(e) => onMudar(e.target.value)} />
);

export { ColorInput };

export type { ColorInputProps } from './types/ColorInput.types';
