// Valores editáveis do volume: a média de volume, as cores das barras e o que aparece no gráfico
export type ValoresDoVolume = {
  comprimento: number;
  corPelaBarra: boolean;
  corAlta: string;
  corBaixa: string;
  mostrarVolume: boolean;
  mostrarMedia: boolean;
};

export type EditorDeVolumeProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  // Em tela cheia o diálogo fica dentro do elemento em tela cheia, sem portal
  dentroDaTelaCheia?: boolean;
  // Valores salvos, mostrados ao abrir o editor
  valores: ValoresDoVolume;
  onSalvar: (valores: ValoresDoVolume) => void;
};
