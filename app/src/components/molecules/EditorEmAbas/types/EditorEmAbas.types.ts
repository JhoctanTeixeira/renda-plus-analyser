import type { ReactNode } from 'react';

// Uma aba do editor: o valor técnico, o rótulo na tela e o conteúdo
export type AbaDoEditor = { valor: string; rotulo: string; icone?: ReactNode; conteudo: ReactNode };

export type EditorEmAbasProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  titulo: string;
  // Abas na ordem em que aparecem; a primeira abre por padrão
  abas: AbaDoEditor[];
  // Chamado a cada abertura, para o editor recarregar o rascunho dos valores salvos
  aoAbrir: () => void;
  onPadroes: () => void;
  // Grava o rascunho e fecha; Cancelar só fecha, e o rascunho é descartado na próxima abertura
  onOk: () => void;
  // Em tela cheia o diálogo fica dentro do elemento em tela cheia, sem portal
  dentroDaTelaCheia?: boolean;
};
