import { Box, CloseButton, Dialog, Portal } from '@chakra-ui/react';
import type { ModalDialogProps } from './types/ModalDialog.types';

// Diálogo modal com título, corpo rolável e botão de fechar
const ModalDialog = ({ gatilho, titulo, aberto, onAbertoChange, children, dentroDaTelaCheia = false, largura = '5xl' }: ModalDialogProps) => (
  <Dialog.Root open={aberto} onOpenChange={(d) => onAbertoChange(d.open)}>
    {gatilho && (
      <Dialog.Trigger asChild>
        <Box as="span" display="inline-flex">
          {gatilho}
        </Box>
      </Dialog.Trigger>
    )}
    <Portal disabled={dentroDaTelaCheia}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content maxW={largura} mx={4}>
          <Dialog.Header>
            <Dialog.Title fontSize="xl">{titulo}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body fontSize="sm" lineHeight="relaxed" maxH="70vh" overflowY="auto">
            {children}
          </Dialog.Body>
          <Dialog.CloseTrigger asChild>
            <CloseButton size="sm" />
          </Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  </Dialog.Root>
);

export { ModalDialog };

export type { ModalDialogProps } from './types/ModalDialog.types';
