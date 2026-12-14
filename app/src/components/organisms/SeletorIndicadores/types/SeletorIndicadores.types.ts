import type { CategoriaIndicador } from '../../../../lib/indicadores/catalogo';

// Camada do gráfico que se liga e desliga no modal (bandas, faixas, média de 50 e vencimento)
export type SeletorCamada = { valor: string; label: string; marcado: boolean; onMudar: (marcado: boolean) => void };

// Seção escolhida na barra lateral: os indicadores ligados, uma categoria de indicadores ou as camadas
export type SecaoSeletor = 'ligados' | 'camadas' | CategoriaIndicador;

export type SeletorIndicadoresProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  // Em tela cheia, o diálogo fica dentro da moldura do gráfico (sem portal)
  dentroDaTelaCheia?: boolean;
  // Ids dos indicadores ligados agora
  ligados: string[];
  onMudar: (id: string, marcado: boolean) => void;
  camadas: SeletorCamada[];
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
