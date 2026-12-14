import { COR_ALTA, COR_BAIXA, COR_PRECO_ATUAL, COR_SERIES } from '../constants';

// Cores escolhidas no painel de período e desvios: uma por banda (as duas linhas da banda) e uma por linha única
export type CoresDasLinhas = {
  bandaDoisDesvios: string;
  bandaUmDesvio: string;
  // Linha do último preço, nas velas do gráfico
  precoAtual: string;
  // Linhas de strike e equilíbrio da opção do simulador
  strike: string;
  equilibrio: string;
  media: string;
  media50: string;
  rsi: string;
  // Cores das barras de volume (de alta e de baixa); a transparência é aplicada no gráfico
  volumeAlta: string;
  volumeBaixa: string;
};

export const CORES_DAS_LINHAS_PADRAO: CoresDasLinhas = {
  bandaDoisDesvios: '#0072B2',
  bandaUmDesvio: '#009E73',
  precoAtual: COR_PRECO_ATUAL,
  strike: COR_SERIES[3],
  equilibrio: COR_SERIES[4],
  media: '#6B6F7B',
  media50: '#7B4FB0',
  rsi: '#B24700',
  volumeAlta: COR_ALTA,
  volumeBaixa: COR_BAIXA,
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
