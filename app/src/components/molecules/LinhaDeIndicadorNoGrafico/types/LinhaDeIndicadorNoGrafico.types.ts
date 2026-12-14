import type { ReactNode } from 'react';
import type { CorDaLinhaNoSeletor } from '../../../organisms/SeletorIndicadores/types/SeletorIndicadores.types';

export type LinhaDeIndicadorNoGraficoProps = {
  // Nome com os parâmetros, como "SMA 20" ou "MACD 12 26 9"
  titulo: string;
  // Uma bolinha de cor por linha do indicador
  cores: CorDaLinhaNoSeletor[];
  // Último valor de cada linha, já formatado; vazio quando o indicador está oculto ou sem dados
  valores: string[];
  oculto: boolean;
  onAlternarOculto: () => void;
  onRemover: () => void;
  // Botão e painel de parâmetros, montados por quem usa a linha
  configuracao: ReactNode;
  dentroDaTelaCheia?: boolean;
};
