import { Box, Link, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type Fonte = { rotulo: string; url: string };

type ExplicaProps = {
  children: ReactNode;
  fontes?: Fonte[];
};

// Bloco recolhível com a explicação e as fontes da seção
const Explica = ({ children, fontes }: ExplicaProps) => (
  <Box as="details" borderWidth="1px" borderStyle="dashed" rounded="md" px={3} mb={4}>
    <Box as="summary" cursor="pointer" color="fg.muted" py={2} fontSize="sm">
      Entenda este bloco e as fontes
    </Box>
    <Box pb={3} fontSize="sm" lineHeight="tall">
      {children}
      {fontes && fontes.length > 0 && (
        <Text mt={2} fontSize="xs" color="fg.muted">
          Fontes:{' '}
          {fontes.map((f, i) => (
            <span key={f.url}>
              {i > 0 && ' · '}
              <Link href={f.url} target="_blank" rel="noopener noreferrer" color="fg.info">
                {f.rotulo}
              </Link>
            </span>
          ))}
        </Text>
      )}
    </Box>
  </Box>
);

export { Explica };
export type { Fonte };
