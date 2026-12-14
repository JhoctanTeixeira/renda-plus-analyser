import type { CategoriaIndicador } from '../../../../lib/indicadores/catalogo';

// Uma cor editável no modal: uma linha de indicador ou de camada, com o nome usado no rótulo acessível e a cor padrão do catálogo
export type CorDaLinhaNoSeletor = { nome: string; cor: string; padrao: string; onMudar: (cor: string) => void };

// Camada do gráfico que se liga e desliga no modal (bandas, faixas, média de 50 e vencimento)
export type SeletorCamada = {
  valor: string;
  label: string;
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  // Cores que a camada usa no gráfico, quando ela tem cor escolhível
  cores?: CorDaLinhaNoSeletor[];
};

// Seção escolhida na barra lateral: os ligados, uma categoria de indicadores ou as camadas
export type SecaoSeletor = 'ligados' | 'camadas' | CategoriaIndicador;

export type SeletorIndicadoresProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  // Em tela cheia, o diálogo fica dentro da moldura do gráfico (sem portal)
  dentroDaTelaCheia?: boolean;
  // Ids dos indicadores ligados agora
  ligados: string[];
  onMudar: (id: string, marcado: boolean) => void;
  // Cores de cada indicador do catálogo, por id; a lista vazia quando o indicador não tem cor escolhível
  coresDosIndicadores: Record<string, CorDaLinhaNoSeletor[]>;
  // Linha do último preço: sempre ligada, só muda de cor
  corDoPreco: CorDaLinhaNoSeletor;
  // Linhas de strike e equilíbrio da opção do simulador: sempre ligadas quando aparecem, só mudam de cor
  coresDoSimulador?: CorDaLinhaNoSeletor[];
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
