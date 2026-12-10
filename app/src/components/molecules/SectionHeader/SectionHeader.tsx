import type { ReactNode } from 'react';
import { Flex, Heading, Stack, Text } from '@chakra-ui/react';

type SectionHeaderProps = {
  titulo: string;
  subtitulo?: string;
  icone?: ReactNode;
  // Ícone de explicação, mostrado no canto direito do cabeçalho
  explicacao?: ReactNode;
};

// Cabeçalho de um cartão: título principal e, logo abaixo, um subtítulo curto de apoio
const SectionHeader = ({ titulo, subtitulo, icone, explicacao }: SectionHeaderProps) => (
  <Flex justify="space-between" align="flex-start" gap={3}>
    <Stack gap={1}>
      <Flex align="center" gap={2}>
        {icone && <Flex as="span" color="pastelGreen.fg" fontSize="lg">{icone}</Flex>}
        <Heading size="lg">{titulo}</Heading>
      </Flex>
      {subtitulo && <Text fontSize="sm" color="fg.muted">{subtitulo}</Text>}
    </Stack>
    {explicacao}
  </Flex>
);

export { SectionHeader };
export type { SectionHeaderProps };
