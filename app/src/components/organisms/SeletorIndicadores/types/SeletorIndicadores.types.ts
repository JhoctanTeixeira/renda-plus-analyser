import type { CategoriaIndicador } from '../../../../lib/indicadores/catalogo';

export type SeletorIndicadoresProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  // Em tela cheia, o diálogo fica dentro da moldura do gráfico (sem portal)
  dentroDaTelaCheia?: boolean;
  // Ids dos indicadores ligados agora
  ligados: string[];
  onMudar: (id: string, marcado: boolean) => void;
};

// Título de cada categoria, na ordem em que aparecem no seletor
export const CATEGORIAS_ORDEM: CategoriaIndicador[] = ['medias', 'tendencia', 'momento', 'volatilidade', 'volume', 'estatistica'];

export const ROTULOS_CATEGORIAS: Record<CategoriaIndicador, string> = {
  medias: 'Médias',
  tendencia: 'Tendência',
  momento: 'Momento',
  volatilidade: 'Volatilidade',
  volume: 'Volume',
  estatistica: 'Estatística',
};
