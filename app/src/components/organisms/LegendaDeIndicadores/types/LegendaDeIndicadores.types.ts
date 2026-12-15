import type { CorDaLinhaNoSeletor } from '../../SeletorIndicadores/types/SeletorIndicadores.types';
import type { ValorIndicador } from '../../BollingerChart/hooks/useIndicadoresGrafico';
import type { ParametrosSalvos } from '../../../../lib/indicadores/configuracaoDosIndicadores';
import type { EstiloDoIndicador, EstilosSalvos } from '../../../../lib/indicadores/estiloDasLinhas';

export type LegendaDeIndicadoresProps = {
  // Indicadores ligados que são desenhados no gráfico, na ordem do catálogo (o Bollinger tem legenda própria)
  ids: string[];
  // Último valor de cada linha desenhada, vindo do gráfico
  valores: ValorIndicador[];
  // Cores de cada linha de cada indicador, por id: colorem os valores de cada linha
  coresDosIndicadores: Record<string, CorDaLinhaNoSeletor[]>;
  parametrosSalvos: ParametrosSalvos;
  // Estilo salvo de cada indicador (tipo, traço, espessura, visibilidade e períodos)
  estilosSalvos: EstilosSalvos;
  // Indicadores ligados, mas escondidos do gráfico; continuam na legenda e contam no limite
  ocultos: string[];
  // Grava os parâmetros confirmados no editor de um indicador
  onSalvarParametros: (id: string, valores: Record<string, number>) => void;
  // Grava de uma vez as cores confirmadas no editor de um indicador, na ordem das linhas
  onSalvarCoresDoIndicador: (id: string, cores: string[]) => void;
  // Grava o estilo confirmado no editor de um indicador
  onSalvarEstilo: (id: string, estilo: EstiloDoIndicador) => void;
  onAlternarOculto: (id: string) => void;
  onRemover: (id: string) => void;
  dentroDaTelaCheia?: boolean;
};
