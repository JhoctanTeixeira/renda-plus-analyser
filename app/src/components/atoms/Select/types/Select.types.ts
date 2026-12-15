import type { ReactNode } from 'react';

// Ícone opcional ao lado do texto da opção, para identificar de relance
export type OpcaoSelect = { valor: string; label: string; icone?: ReactNode };

export type SelectProps = {
  value: string;
  onChange: (valor: string) => void;
  opcoes: OpcaoSelect[];
  label?: string;
  // Mostra o rótulo acima do campo, como nos demais campos de formulário
  mostrarRotulo?: boolean;
  largura?: string;
  obrigatorio?: boolean;
  // Em tela cheia a lista fica dentro do elemento em tela cheia, senão ela não recebe clique
  dentroDaTelaCheia?: boolean;
};
