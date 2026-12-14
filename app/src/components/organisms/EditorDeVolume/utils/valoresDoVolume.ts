import { COR_ALTA, COR_BAIXA } from '../../../../lib/constants';
import { parseBR } from '../../../../lib/formatacao/numbers';
import type { ValoresDoVolume } from '../types/EditorDeVolume.types';

// Valores de fábrica do volume, usados pelo botão Padrões do editor
export const VALORES_PADRAO_DO_VOLUME: ValoresDoVolume = {
  comprimento: 20,
  corPelaBarra: false,
  corAlta: COR_ALTA,
  corBaixa: COR_BAIXA,
  mostrarVolume: true,
  mostrarMedia: false,
};

// Comprimento digitado: número inteiro a partir de 1; qualquer outra coisa volta ao padrão
export const comprimentoDoTexto = (texto: string): number => {
  const numero = Math.round(parseBR(texto));
  return Number.isFinite(numero) && numero >= 1 ? numero : VALORES_PADRAO_DO_VOLUME.comprimento;
};
