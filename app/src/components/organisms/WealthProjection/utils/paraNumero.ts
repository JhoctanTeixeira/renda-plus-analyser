import { parseBR } from '../../../../lib/formatacao/numbers';

// Texto digitado em número; campo vazio ou inválido vale zero
export const paraNumero = (texto: string) => parseBR(texto) || 0;
