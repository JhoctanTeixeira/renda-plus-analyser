export type RodapeDoEditorProps = {
  // Volta os valores ao padrão, sem salvar
  onPadroes: () => void;
  // Descarta o rascunho e fecha
  onCancelar: () => void;
  // Grava o rascunho e fecha
  onOk: () => void;
};
