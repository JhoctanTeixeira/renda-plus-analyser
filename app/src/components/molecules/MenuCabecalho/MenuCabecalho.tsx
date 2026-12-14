import { IconButton, Menu, Portal, Tooltip } from '@chakra-ui/react';
import { LuMenu } from 'react-icons/lu';
import type { MenuCabecalhoProps } from './types/MenuCabecalho.types';

// Botão de menu sanduíche do cabeçalho: junta as ações que, no celular, não cabem na linha
const MenuCabecalho = ({ acoes }: MenuCabecalhoProps) => (
  <Menu.Root positioning={{ placement: 'bottom-end' }}>
    <Tooltip.Root openDelay={200} positioning={{ placement: 'top' }}>
      <Menu.Trigger asChild>
        <Tooltip.Trigger asChild>
          <IconButton colorPalette="pastelGreen" flexShrink={0} size="sm" variant="outline" aria-label="Mais ações">
            <LuMenu />
          </IconButton>
        </Tooltip.Trigger>
      </Menu.Trigger>
      <Tooltip.Positioner>
        <Tooltip.Content maxW="xs" fontSize="xs" textTransform="none" letterSpacing="normal" fontWeight="normal">
          Mais ações
        </Tooltip.Content>
      </Tooltip.Positioner>
    </Tooltip.Root>
    <Portal>
      <Menu.Positioner>
        <Menu.Content minW="56">
          {acoes.map((acao) => (
            <Menu.Item key={acao.valor} value={acao.valor} onClick={acao.onSelecionar}>
              {acao.icone}
              {acao.label}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Positioner>
    </Portal>
  </Menu.Root>
);

export { MenuCabecalho };

export type { MenuCabecalhoAcao, MenuCabecalhoProps } from './types/MenuCabecalho.types';
