import { CloseButton, Flex, Popover, Portal, Stack, Text } from '@chakra-ui/react';
import { ColorInput } from '../../atoms/ColorInput/ColorInput';
import { NumberField } from '../../atoms/NumberField/NumberField';
import type { ParametersPopoverProps } from './types/ParametersPopover.types';
import { ROTULOS_DAS_CORES } from './types/ParametersPopover.types';

// Painel com o período, os desvios e as cores das linhas, aberto pelo rótulo do gráfico
const ParametersPopover = ({
  aberto,
  onAbertoChange,
  periodo,
  onPeriodo,
  desvios,
  onDesvios,
  cores,
  onMudarCor,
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
              <Stack gap={2} borderTopWidth="1px" borderColor="border" pt={3}>
                <Text fontSize="xs" fontWeight="semibold" color="fg.muted">
                  Cores das linhas
                </Text>
                {ROTULOS_DAS_CORES.map(({ chave, rotulo }) => (
                  <Flex key={chave} align="center" justify="space-between" gap={3}>
                    <Text fontSize="sm">{rotulo}</Text>
                    <ColorInput valor={cores[chave]} onMudar={(cor) => onMudarCor(chave, cor)} nomeAcessivel={`Cor: ${rotulo}`} />
                  </Flex>
                ))}
              </Stack>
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
