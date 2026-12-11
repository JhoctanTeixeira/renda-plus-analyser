import { Button, FileUpload, Text } from '@chakra-ui/react';
import { LuUpload } from 'react-icons/lu';
import type { FileFieldProps } from './types/FileField.types';

// Escolha de um ou mais arquivos do computador com o FileUpload do Chakra
const FileField = ({ label, aceita, ajuda, carregando = false, onSelecionar }: FileFieldProps) => {
  return (
    <FileUpload.Root
      gap={2}
      maxFiles={Infinity}
      accept={aceita}
      w={{ base: '100%', md: 'auto' }}
      onFileChange={({ acceptedFiles }) => {
        if (acceptedFiles.length === 0) return;
        onSelecionar(acceptedFiles);
      }}
    >
      <FileUpload.Label>{label}</FileUpload.Label>
      <FileUpload.HiddenInput />
      <FileUpload.Trigger asChild>
        <Button variant="outline" size="sm" colorPalette="pastelGreen" w={{ base: '100%', md: 'auto' }} loading={carregando}>
          <LuUpload /> Escolher arquivo
        </Button>
      </FileUpload.Trigger>
      {ajuda && <Text fontSize="xs" color="fg.muted">{ajuda}</Text>}
    </FileUpload.Root>
  );
};

export { FileField };

export type { FileAccept, FileFieldProps } from './types/FileField.types';
