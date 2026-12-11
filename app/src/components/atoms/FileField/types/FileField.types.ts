export type FileAccept = Record<string, string[]>;

export type FileFieldProps = {
  label: string;
  aceita: FileAccept;
  ajuda?: string;
  // Mostra o carregamento no botão enquanto os arquivos são lidos
  carregando?: boolean;
  onSelecionar: (arquivos: File[]) => void;
};
