import type { ReactNode } from 'react';

// Um parâmetro editável: chave técnica, nome na tela, valor atual e padrão do catálogo
export type CampoDeParametro = { chave: string; rotulo: string; valor: number; padrao: number };

export type ConfiguracaoDeParametrosProps = {
  campos: CampoDeParametro[];
  onMudar: (chave: string, valor: number) => void;
  onRestaurar: () => void;
  // Em tela cheia o painel fica dentro do elemento em tela cheia, sem portal
  dentroDaTelaCheia?: boolean;
  // Dica do botão que abre o painel
  dica: string;
  // Botão que abre o painel (ex.: ícone de engrenagem)
  children: ReactNode;
};
