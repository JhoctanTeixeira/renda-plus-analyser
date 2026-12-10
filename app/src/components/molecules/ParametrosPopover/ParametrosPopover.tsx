import { Flex, Popover, Portal } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import type { ParametrosPopoverProps } from './types/ParametrosPopover.types';

// Painel com o período e os desvios da banda de Bollinger, aberto pelo menu do gráfico
const ParametrosPopover = ({ aberto, onAbertoChange, periodo, onPeriodo, desvios, onDesvios, children }: ParametrosPopoverProps) => (
  <Popover.Root open={aberto} onOpenChange={(d) => onAbertoChange(d.open)} positioning={{ placement: 'bottom-start' }}>
    <Popover.Anchor asChild>
      <Flex align="center" alignSelf="flex-start" pointerEvents="auto">{children}</Flex>
    </Popover.Anchor>
    <Portal>
      <Popover.Positioner>
        <Popover.Content w="auto">
          <Popover.Body>
            <Flex gap={3}>
              <NumberField label="Período" valor={periodo} onMudar={onPeriodo} casas={0} placeholder="20" />
              <NumberField label="Desvios" valor={desvios} onMudar={onDesvios} casas={1} placeholder="2" />
            </Flex>
          </Popover.Body>
        </Popover.Content>
      </Popover.Positioner>
    </Portal>
  </Popover.Root>
);

export { ParametrosPopover };

export type { ParametrosPopoverProps } from './types/ParametrosPopover.types';
