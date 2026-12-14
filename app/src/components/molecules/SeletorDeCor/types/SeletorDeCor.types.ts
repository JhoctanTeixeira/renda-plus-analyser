export type SeletorDeCorProps = {
  // Cor atual da linha
  cor: string;
  // Nome da linha, usado nos nomes acessíveis
  nome: string;
  onMudar: (cor: string) => void;
  // Em tela cheia o painel fica dentro do elemento em tela cheia, sem portal (senão some fora dele)
  dentroDaTelaCheia?: boolean;
};
