import { CloseButton, Flex, Popover, Portal } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import type { ParametersPopoverProps } from './types/ParametersPopover.types';

// Painel com o período e os desvios da banda de Bollinger, aberto pelo menu do gráfico
const ParametersPopover = ({
  aberto,
  onAbertoChange,
  periodo,
  onPeriodo,
  desvios,
  onDesvios,
  dentroDaTelaCheia = false,
  children,
}: ParametersPopoverProps) => (
  <Popover.Root open={aberto} onOpenChange={(d) => onAbertoChange(d.open)} positioning={{ placement: 'bottom-start' }}>
    <Popover.Anchor asChild>
      <Flex align="center" alignSelf="flex-start" pointerEvents="auto">
        {children}
      </Flex>
    </Popover.Anchor>
    <Portal disabled={dentroDaTelaCheia}>
      <Popover.Positioner>
        <Popover.Content w="auto" maxW="90vw" position="relative">
          <Popover.Body>
            <Flex gap={3} wrap="wrap">
              <NumberField label="Período" valor={periodo} onMudar={onPeriodo} casas={0} placeholder="20" />
              <NumberField label="Desvios" valor={desvios} onMudar={onDesvios} casas={1} placeholder="2" />
            </Flex>
          </Popover.Body>
          <Popover.CloseTrigger asChild>
            <CloseButton size="xs" variant="ghost" position="absolute" top={2} right={2} aria-label="Fechar" />
          </Popover.CloseTrigger>
        </Popover.Content>
      </Popover.Positioner>
    </Portal>
  </Popover.Root>
);

export { ParametersPopover };

export type { ParametersPopoverProps } from './types/ParametersPopover.types';
