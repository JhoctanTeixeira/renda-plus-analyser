import { Box, Portal, Tooltip } from '@chakra-ui/react';
import type { InfoTooltipProps } from './types/InfoTooltip.types';

// Texto curto de ajuda que aparece ao passar o mouse (ou focar) no rótulo, ou no botão quando `sublinhado` é falso
const InfoTooltip = ({ texto, children, sublinhado = true, posicao = 'top' }: InfoTooltipProps) => (
  <Tooltip.Root openDelay={200} positioning={{ placement: posicao }}>
    <Tooltip.Trigger asChild>
      {sublinhado ? (
        <Box as="span" cursor="help" textDecoration="underline dotted" tabIndex={0}>
          {children}
        </Box>
      ) : (
        children
      )}
    </Tooltip.Trigger>
    {/* Num portal, a dica não cria rolagem nem fica presa dentro de colunas com overflow */}
    <Portal>
      <Tooltip.Positioner>
        <Tooltip.Content maxW="xs" fontSize="xs" textTransform="none" letterSpacing="normal" fontWeight="normal">
          {texto}
        </Tooltip.Content>
      </Tooltip.Positioner>
    </Portal>
  </Tooltip.Root>
);

export { InfoTooltip };

export type { InfoTooltipProps } from './types/InfoTooltip.types';
