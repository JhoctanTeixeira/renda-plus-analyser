import { COR_ALTA, COR_BAIXA, COR_MEDIA, COR_MEDIA_50, COR_SERIES } from '../constants';

// Cores escolhidas no painel de período e desvios: uma por banda (as duas linhas da banda) e uma por linha única
export type CoresDasLinhas = {
  bandaDoisDesvios: string;
  bandaUmDesvio: string;
  media: string;
  media50: string;
  rsi: string;
};

export const CORES_DAS_LINHAS_PADRAO: CoresDasLinhas = {
  bandaDoisDesvios: COR_ALTA,
  bandaUmDesvio: COR_BAIXA,
  media: COR_MEDIA,
  media50: COR_MEDIA_50,
  rsi: COR_SERIES[2],
};

const COR_HEXADECIMAL = /^#[0-9a-f]{6}$/i;

// Junta as cores salvas às do padrão: cor inválida ou ausente volta ao padrão
export const mesclarCoresDasLinhas = (salvas: Partial<Record<keyof CoresDasLinhas, unknown>> = {}): CoresDasLinhas => {
  const resultado = { ...CORES_DAS_LINHAS_PADRAO };
  for (const chave of Object.keys(CORES_DAS_LINHAS_PADRAO) as (keyof CoresDasLinhas)[]) {
    const valor = salvas[chave];
    if (typeof valor === 'string' && COR_HEXADECIMAL.test(valor)) resultado[chave] = valor;
  }
  return resultado;
};
