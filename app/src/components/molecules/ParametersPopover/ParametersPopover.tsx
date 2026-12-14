import { CloseButton, Flex, Popover, Portal, Stack } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import type { ParametersPopoverProps } from './types/ParametersPopover.types';

// Painel com o período e os desvios da Bollinger, aberto pela legenda. As cores ficam nas bolinhas de cada linha da legenda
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
            <Stack gap={4}>
              <Flex gap={3} wrap="wrap">
                <NumberField label="Período" valor={periodo} onMudar={onPeriodo} casas={0} placeholder="20" />
                <NumberField label="Desvios" valor={desvios} onMudar={onDesvios} casas={1} placeholder="2" />
              </Flex>
            </Stack>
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
