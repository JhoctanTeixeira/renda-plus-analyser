import type { ReactNode } from 'react';
import { Flex, Popover, Portal } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';

type ParametrosPopoverProps = {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  periodo: string;
  onPeriodo: (valor: string) => void;
  desvios: string;
  onDesvios: (valor: string) => void;
  // Elemento em que o painel se ancora
  children: ReactNode;
};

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
              <NumberField rotulo="Período" valor={periodo} onMudar={onPeriodo} casas={0} placeholder="20" />
              <NumberField rotulo="Desvios" valor={desvios} onMudar={onDesvios} casas={1} placeholder="2" />
            </Flex>
          </Popover.Body>
        </Popover.Content>
      </Popover.Positioner>
    </Portal>
  </Popover.Root>
);

export { ParametrosPopover };
export type { ParametrosPopoverProps };
