import { useState } from 'react';
import { Button, FileUpload, Text } from '@chakra-ui/react';
import { LuUpload } from 'react-icons/lu';

type FileAccept = Record<string, string[]>;

type FileFieldProps = {
  rotulo: string;
  aceita: FileAccept;
  ajuda?: string;
  onSelecionar: (arquivo: File) => void;
};

// Escolha de um arquivo do computador com o FileUpload do Chakra: um arquivo por vez, com nome e tamanho à vista
const FileField = ({ rotulo, aceita, ajuda, onSelecionar }: FileFieldProps) => {
  // Nome do arquivo escolhido, mostrado em texto só quando existe (sem item vazio no espaçamento)
  const [nomeEscolhido, setNomeEscolhido] = useState('');
  return (
    <FileUpload.Root
      gap={2}
      maxFiles={1}
      accept={aceita}
      onFileChange={({ acceptedFiles }) => {
        const arquivo = acceptedFiles[0];
        if (!arquivo) return;
        setNomeEscolhido(arquivo.name);
        onSelecionar(arquivo);
      }}
    >
      <FileUpload.Label>{rotulo}</FileUpload.Label>
      <FileUpload.HiddenInput />
      <FileUpload.Trigger asChild>
        <Button variant="outline" size="sm" colorPalette="pastelGreen">
          <LuUpload /> Escolher arquivo
        </Button>
      </FileUpload.Trigger>
      {nomeEscolhido && <Text fontSize="xs" color="fg.muted">{nomeEscolhido}</Text>}
      {ajuda && <Text fontSize="xs" color="fg.muted">{ajuda}</Text>}
    </FileUpload.Root>
  );
};

export { FileField };
export type { FileAccept, FileFieldProps };
