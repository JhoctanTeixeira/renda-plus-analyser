import { COR_ALTA, COR_BAIXA, COR_PETROLEO, COR_PRECO_ATUAL, COR_SERIES } from '../constants';
import { ehCorValida } from './cores';

// Cores escolhidas no painel de período e desvios: uma por banda (as duas linhas da banda) e uma por linha única
export type CoresDasLinhas = {
  bandaDoisDesvios: string;
  bandaUmDesvio: string;
  // Linha do último preço, nas velas do gráfico
  precoAtual: string;
  // Linhas de strike e equilíbrio da opção do simulador
  strike: string;
  equilibrio: string;
  // Linha do strike da compra de proteção da trava
  compraStrike: string;
  media: string;
  media50: string;
  rsi: string;
  // Linha do petróleo WTI (comparação)
  petroleo: string;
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
  compraStrike: COR_SERIES[8],
  media: '#6B6F7B',
  media50: '#7B4FB0',
  rsi: '#B24700',
  petroleo: COR_PETROLEO,
  volumeAlta: COR_ALTA,
  volumeBaixa: COR_BAIXA,
};

// Junta as cores salvas às do padrão: cor inválida ou ausente volta ao padrão
export const mesclarCoresDasLinhas = (salvas: Partial<Record<keyof CoresDasLinhas, unknown>> = {}): CoresDasLinhas => {
  const resultado = { ...CORES_DAS_LINHAS_PADRAO };
  for (const chave of Object.keys(CORES_DAS_LINHAS_PADRAO) as (keyof CoresDasLinhas)[]) {
    const valor = salvas[chave];
    if (ehCorValida(valor)) resultado[chave] = valor;
  }
  return resultado;
};
