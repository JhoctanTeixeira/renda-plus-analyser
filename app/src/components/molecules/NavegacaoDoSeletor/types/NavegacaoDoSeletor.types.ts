export type ItemNavegacao<T extends string> = {
  valor: T;
  rotulo: string;
  // Título do grupo ao qual o item pertence (ex.: "Indicadores"); o grupo aparece antes do primeiro item dele
  grupo: string;
  contagem: number;
};

export type NavegacaoDoSeletorProps<T extends string> = {
  itens: ItemNavegacao<T>[];
  // Item aberto; null quando a lista mostra uma busca
  ativa: T | null;
  onMudar: (valor: T) => void;
};
