export type FileAccept = Record<string, string[]>;

export type FileFieldProps = {
  label: string;
  aceita: FileAccept;
  ajuda?: string;
  onSelecionar: (arquivo: File) => void;
};
