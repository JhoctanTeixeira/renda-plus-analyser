import type { ReactNode } from 'react';
import type { CoresDasLinhas } from '../../../../lib/graficos/coresDasLinhas';

export type ParametersPopoverProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  periodo: string;
  onPeriodo: (valor: string) => void;
  desvios: string;
  onDesvios: (valor: string) => void;
  // Cores atuais das linhas e a troca de cor de uma linha
  cores: CoresDasLinhas;
  onMudarCor: (chave: keyof CoresDasLinhas, cor: string) => void;
  // Em tela cheia o painel fica dentro do elemento em tela cheia, sem portal (senão some fora dele)
  dentroDaTelaCheia?: boolean;
  // Elemento em que o painel se ancora
  children: ReactNode;
};

// Linhas com seletor de cor: uma por banda (as duas linhas da banda) e uma por linha única
export const ROTULOS_DAS_CORES: { chave: keyof CoresDasLinhas; rotulo: string }[] = [
  { chave: 'bandaDoisDesvios', rotulo: 'Banda de 2 desvios' },
  { chave: 'bandaUmDesvio', rotulo: 'Banda de 1 desvio' },
  { chave: 'media', rotulo: 'Média (20)' },
  { chave: 'media50', rotulo: 'Média de 50' },
  { chave: 'rsi', rotulo: 'RSI (14)' },
];
