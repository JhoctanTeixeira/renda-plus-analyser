import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';
import type { FileAccept } from '../../../atoms/FileField/FileField';

export type OptionsImportProps = {
  quantidade: number;
  onImportar: (opcoes: OpcaoImportada[]) => void;
  onRemover: () => void;
};

// Planilhas da B3 em CSV ou Excel
export const PLANILHA_ACEITA: FileAccept = {
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};
