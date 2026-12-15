import type { ReactNode } from 'react';

export type ColorPickerProps = {
  // Cor atual, em hexadecimal (ex.: #7B4FB0)
  valor: string;
  onMudar: (cor: string) => void;
  // Nome acessível do botão que abre o seletor
  nomeAcessivel: string;
  // Cores prontas mostradas no painel, na ordem de uso
  cores: string[];
  // Em tela cheia o painel fica dentro do elemento em tela cheia, sem portal
  dentroDaTelaCheia?: boolean;
  // Controles extras abaixo das cores (ex.: espessura e traço da linha), no mesmo painel
  conteudoExtra?: ReactNode;
};
