import { Button, Flex } from '@chakra-ui/react';
import type { RodapeDoEditorProps } from './types/RodapeDoEditor.types';

// Rodapé dos editores em diálogo: Padrões à esquerda; Cancelar e Ok à direita
const RodapeDoEditor = ({ onPadroes, onCancelar, onOk }: RodapeDoEditorProps) => (
  <Flex justify="space-between" align="center" gap={2} pt={5} wrap="wrap">
    <Button variant="outline" size="sm" onClick={onPadroes}>
      Padrões
    </Button>
    <Flex gap={2}>
      <Button variant="outline" size="sm" onClick={onCancelar}>
        Cancelar
      </Button>
      <Button size="sm" onClick={onOk}>
        Ok
      </Button>
    </Flex>
  </Flex>
);

export { RodapeDoEditor };

export type { RodapeDoEditorProps } from './types/RodapeDoEditor.types';
