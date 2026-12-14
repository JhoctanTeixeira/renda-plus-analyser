import type { CorDaLinhaNoSeletor } from '../../SeletorIndicadores/types/SeletorIndicadores.types';
import type { ValorIndicador } from '../../BollingerChart/hooks/useIndicadoresGrafico';
import type { ParametrosSalvos } from '../../../../lib/indicadores/configuracaoDosIndicadores';

export type LegendaDeIndicadoresProps = {
  // Indicadores ligados que são desenhados no gráfico, na ordem do catálogo (o Bollinger tem legenda própria)
  ids: string[];
  // Último valor de cada linha desenhada, vindo do gráfico
  valores: ValorIndicador[];
  // Cores de cada linha de cada indicador, por id: colorem os valores de cada linha
  coresDosIndicadores: Record<string, CorDaLinhaNoSeletor[]>;
  parametrosSalvos: ParametrosSalvos;
  // Indicadores ligados, mas escondidos do gráfico; continuam na legenda e contam no limite
  ocultos: string[];
  onMudarParametro: (id: string, chave: string, valor: number) => void;
  onRestaurarParametros: (id: string) => void;
  onAlternarOculto: (id: string) => void;
  onRemover: (id: string) => void;
  dentroDaTelaCheia?: boolean;
};
