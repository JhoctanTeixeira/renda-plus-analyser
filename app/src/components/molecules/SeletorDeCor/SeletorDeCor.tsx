import { ColorPicker } from '../../atoms/ColorPicker/ColorPicker';
import { COR_SERIES } from '../../../lib/constants';
import type { SeletorDeCorProps } from './types/SeletorDeCor.types';

// Bolinha com a cor da linha, com o seletor de cor do Chakra e as cores prontas da série
const SeletorDeCor = ({ cor, nome, onMudar, dentroDaTelaCheia = false }: SeletorDeCorProps) => (
  <ColorPicker valor={cor} onMudar={onMudar} nomeAcessivel={`Cor da linha ${nome}`} cores={[...COR_SERIES]} dentroDaTelaCheia={dentroDaTelaCheia} />
);

export { SeletorDeCor };

export type { SeletorDeCorProps } from './types/SeletorDeCor.types';
