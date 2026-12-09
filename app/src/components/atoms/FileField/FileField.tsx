import { Field, Input } from '@chakra-ui/react';

type FileFieldProps = {
  rotulo: string;
  aceita: string;
  ajuda?: string;
  onSelecionar: (arquivo: File) => void;
};

// Campo para escolher um arquivo do computador, com rótulo acima. Escolher o mesmo arquivo de novo também dispara.
const FileField = ({ rotulo, aceita, ajuda, onSelecionar }: FileFieldProps) => (
  <Field.Root>
    <Field.Label>{rotulo}</Field.Label>
    <Input
      type="file"
      accept={aceita}
      p={1}
      onChange={(evento) => {
        const arquivo = evento.target.files?.[0];
        evento.target.value = '';
        if (arquivo) onSelecionar(arquivo);
      }}
    />
    {ajuda && <Field.HelperText>{ajuda}</Field.HelperText>}
  </Field.Root>
);

export { FileField };
export type { FileFieldProps };
