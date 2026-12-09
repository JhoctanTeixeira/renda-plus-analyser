import { Heading, Stack, Text } from '@chakra-ui/react';

type SectionHeaderProps = {
  titulo: string;
  subtitulo?: string;
};

// Cabeçalho de um cartão: título principal e, logo abaixo, um subtítulo curto de apoio
const SectionHeader = ({ titulo, subtitulo }: SectionHeaderProps) => (
  <Stack gap={1}>
    <Heading size="lg">{titulo}</Heading>
    {subtitulo && <Text fontSize="sm" color="fg.muted">{subtitulo}</Text>}
  </Stack>
);

export { SectionHeader };
export type { SectionHeaderProps };
