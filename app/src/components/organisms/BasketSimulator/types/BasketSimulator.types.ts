import type { LinhaDaCesta, TotaisDaCesta } from '../../../../lib/simulador/linhaDaCesta';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';
import type { SavedLeg } from '../../../../lib/simulador/simulator';

import type { AnaliseDaSerie } from '../../../../lib/mercado/opcoesAnalytics';
import type { SerieDaBrapi } from '../../../../lib/mercado/opcoesCadeia';

export type BasketSimulatorProps = {
  // Análises da brapi das séries da cesta, para mostrar o ticker da opção
  analises: AnaliseDaSerie[];
  // Enquanto a brapi carrega, o código fica vazio em vez de mostrar Manual
  carregandoAnalises: boolean;
  // Séries da brapi (strike e ticker) por série (chave tipo|aaaa-mm-dd); vazio quando não há
  strikesDaBrapi: Record<string, SerieDaBrapi[]>;
  // Vencimentos do seletor de cada opção (brapi para PETR4, senão a lista da plataforma)
  opcoesVencimento: { valor: string; label: string }[];
  // Mostra ou oculta a área de gráfico, controlada pelo checkbox ao lado dos grupos da tabela
  mostrarGrafico: boolean;
  onMostrarGrafico: (mostrar: boolean) => void;
  pernas: SavedLeg[];
  linhas: LinhaDaCesta[];
  totais: TotaisDaCesta;
  opcoes: OpcaoImportada[];
  // Resumo da última planilha usada ou aviso de strike fora da planilha
  mensagem: string;
  onAlterar: (indice: number, parcial: Partial<SavedLeg>) => void;
  onEscolherImportada: (indice: number, opcao: OpcaoImportada) => void;
  onAdicionar: () => void;
  // Remove a opção pelo índice e também a volatilidade dela nas curvas
  onRemover: (indice: number) => void;
};
