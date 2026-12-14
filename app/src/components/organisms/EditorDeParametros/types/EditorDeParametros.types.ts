import type { CorDaLinhaNoSeletor } from '../../SeletorIndicadores/types/SeletorIndicadores.types';

// Um parâmetro editável: chave técnica, nome na tela, valor atual e padrão
export type CampoDeParametro = { chave: string; rotulo: string; valor: number; padrao: number };

export type EditorDeParametrosProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  // Nome do que está sendo editado, no cabeçalho do diálogo
  titulo: string;
  campos: CampoDeParametro[];
  // Recebe os valores confirmados com Ok, por chave
  onSalvar: (valores: Record<string, number>) => void;
  // Cores das linhas do que está sendo editado, na ordem da legenda
  cores: CorDaLinhaNoSeletor[];
  // Recebe as cores confirmadas com Ok, na mesma ordem de cores; grava tudo de uma vez
  onSalvarCores: (cores: string[]) => void;
  // Em tela cheia o diálogo fica dentro do elemento em tela cheia, sem portal
  dentroDaTelaCheia?: boolean;
};
