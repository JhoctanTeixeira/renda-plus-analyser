import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';
import type { PernaCompraTrava } from '../../../../lib/simulador/trava';

export type PernaCompraTravaProps = {
  // Campos da perna comprada (strike, preço de entrada e volatilidade)
  compra: PernaCompraTrava;
  // PUTs importadas do mesmo vencimento da venda, para escolher uma
  opcoesImportadas: OpcaoImportada[];
  onAlterar: (parcial: Partial<PernaCompraTrava>) => void;
  onEscolherImportada: (opcao: OpcaoImportada) => void;
};
