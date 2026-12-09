import { Box, Tooltip } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type InfoTooltipProps = {
  texto: string;
  children: ReactNode;
};

// Texto curto de ajuda que aparece ao passar o mouse (ou focar) no rótulo marcado com linha pontilhada
const InfoTooltip = ({ texto, children }: InfoTooltipProps) => (
  <Tooltip.Root openDelay={200} positioning={{ placement: 'top' }}>
    <Tooltip.Trigger asChild>
      <Box as="span" cursor="help" textDecoration="underline dotted" tabIndex={0}>
        {children}
      </Box>
    </Tooltip.Trigger>
    <Tooltip.Positioner>
      <Tooltip.Content maxW="xs" fontSize="xs" textTransform="none" letterSpacing="normal" fontWeight="normal">{texto}</Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Root>
);

export { InfoTooltip };
