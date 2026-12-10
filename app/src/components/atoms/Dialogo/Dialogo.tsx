import { CloseButton, Dialog, Portal } from '@chakra-ui/react';
import type { DialogoProps } from './types/Dialogo.types';

// Diálogo modal com título, corpo rolável e botão de fechar
const Dialogo = ({ gatilho, titulo, aberto, onAbertoChange, children }: DialogoProps) => (
  <Dialog.Root open={aberto} onOpenChange={(d) => onAbertoChange(d.open)}>
    <Dialog.Trigger asChild>{gatilho}</Dialog.Trigger>
    <Portal>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content maxW="5xl">
          <Dialog.Header>
            <Dialog.Title fontSize="xl">{titulo}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body fontSize="md" lineHeight="tall" maxH="70vh" overflowY="auto">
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

export { Dialogo };

export type { DialogoProps } from './types/Dialogo.types';
