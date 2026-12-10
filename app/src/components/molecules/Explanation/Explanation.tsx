import { Fragment, useState, type ReactNode } from 'react';
import { CloseButton, Dialog, IconButton, Link, Portal, Stack, Text } from '@chakra-ui/react';
import { LuInfo, LuLink } from 'react-icons/lu';
import { ExplanationItem } from '../ExplanationItem/ExplanationItem';

type Fonte = { rotulo: string; url: string };

type ExplanationProps = {
  // Nome do cartão, usado no título do diálogo
  titulo: string;
  children: ReactNode;
  fontes?: Fonte[];
};

// Ícone de informação que abre um diálogo com a explicação e as fontes da seção
const Explanation = ({ titulo, children, fontes }: ExplanationProps) => {
  const tituloDialogo = `Entenda: ${titulo}`;
  const [aberto, setAberto] = useState(false);
  return (
    <Dialog.Root open={aberto} onOpenChange={(d) => setAberto(d.open)}>
      <Dialog.Trigger asChild>
        <IconButton size="xs" variant="ghost" aria-label={tituloDialogo} title={tituloDialogo}>
          <LuInfo />
        </IconButton>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="5xl">
            <Dialog.Header>
              <Dialog.Title fontSize="xl">{tituloDialogo}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body fontSize="md" lineHeight="tall" maxH="70vh" overflowY="auto">
              <Stack gap={4}>
              {children}
              {fontes && fontes.length > 0 && (
                <ExplanationItem icone={<LuLink />}>
                  <Text fontSize="sm" color="fg.muted">
                    Fontes:{' '}
                    {fontes.map((f, i) => (
                      <Fragment key={f.url}>
                        {i > 0 && ' · '}
                        <Link href={f.url} target="_blank" rel="noopener noreferrer" color="fg.info">
                          {f.rotulo}
                        </Link>
                      </Fragment>
                    ))}
                  </Text>
                </ExplanationItem>
              )}
              </Stack>
            </Dialog.Body>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export { Explanation };
export type { Fonte };
