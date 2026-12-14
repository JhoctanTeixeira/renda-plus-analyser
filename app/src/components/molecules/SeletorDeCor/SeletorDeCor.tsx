import { chakra, Flex, Popover, Portal, SimpleGrid, Stack, Text, Tooltip } from '@chakra-ui/react';
import { ColorInput } from '../../atoms/ColorInput/ColorInput';
import { COR_SERIES } from '../../../lib/constants';
import type { SeletorDeCorProps } from './types/SeletorDeCor.types';

// Bolinha com a cor da linha. Ao clicar, abre cores prontas e um seletor livre, como no painel de indicadores do TradingView
const SeletorDeCor = ({ cor, nome, onMudar, dentroDaTelaCheia = false }: SeletorDeCorProps) => (
  <Popover.Root positioning={{ placement: 'bottom-start' }} lazyMount unmountOnExit>
    <Tooltip.Root openDelay={200} positioning={{ placement: 'top' }}>
      <Popover.Trigger asChild>
        <Tooltip.Trigger asChild>
          <chakra.button
            type="button"
            aria-label={`Cor da linha ${nome}`}
            w="3"
            h="3"
            rounded="full"
            bg={cor}
            borderWidth="1px"
            borderColor="fg.muted"
            flexShrink={0}
            cursor="pointer"
            pointerEvents="auto"
          />
        </Tooltip.Trigger>
      </Popover.Trigger>
      <Portal disabled={dentroDaTelaCheia}>
        <Tooltip.Positioner>
          <Tooltip.Content maxW="xs" fontSize="xs" textTransform="none" letterSpacing="normal" fontWeight="normal">
            Escolher a cor da linha
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
    <Portal disabled={dentroDaTelaCheia}>
      <Popover.Positioner pointerEvents="auto">
        <Popover.Content w="auto" maxW="90vw">
          <Popover.Body>
            <Stack gap={3}>
              <SimpleGrid columns={5} gap={2}>
                {COR_SERIES.map((corPronta) => (
                  <chakra.button
                    type="button"
                    key={corPronta}
                    aria-label={`Usar a cor ${corPronta}`}
                    aria-pressed={corPronta.toLowerCase() === cor.toLowerCase()}
                    onClick={() => onMudar(corPronta)}
                    w="6"
                    h="6"
                    rounded="sm"
                    bg={corPronta}
                    borderWidth="2px"
                    borderColor={corPronta.toLowerCase() === cor.toLowerCase() ? 'fg' : 'transparent'}
                    cursor="pointer"
                  />
                ))}
              </SimpleGrid>
              <Flex align="center" justify="space-between" gap={3}>
                <Text fontSize="sm">Outra cor</Text>
                <ColorInput valor={cor} onMudar={onMudar} nomeAcessivel={`Outra cor para ${nome}`} />
              </Flex>
            </Stack>
          </Popover.Body>
        </Popover.Content>
      </Popover.Positioner>
    </Portal>
  </Popover.Root>
);

export { SeletorDeCor };

export type { SeletorDeCorProps } from './types/SeletorDeCor.types';
