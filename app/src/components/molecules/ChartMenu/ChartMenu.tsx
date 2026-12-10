import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { LuEllipsis } from 'react-icons/lu';
import type { ChartMenuProps } from './types/ChartMenu.types';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';

// Grupo de escolha única: aparece com marcação na opção ativa

// Botão de três pontos com as opções do gráfico: grupos de escolha única e ações
const ChartMenu = ({ grupos, acoes }: ChartMenuProps) => (
  <Menu.Root positioning={{ placement: 'bottom-start' }}>
    <Menu.Trigger asChild>
      <InfoTooltip texto="Opções do gráfico" sublinhado={false}>
        <IconButton size="sm" variant="outline" css={{ '& svg': { width: '4', height: '4' } }} colorPalette="pastelGreen" borderColor="border.emphasized" bg="bg.subtle" aria-label="Opções do gráfico">
          <LuEllipsis />
        </IconButton>
      </InfoTooltip>
    </Menu.Trigger>
    <Portal>
      <Menu.Positioner>
        <Menu.Content minW="56">
          {grupos.map((grupo) => (
            <Menu.ItemGroup key={grupo.label}>
              <Menu.ItemGroupLabel>{grupo.label}</Menu.ItemGroupLabel>
              <Menu.RadioItemGroup value={grupo.valor} onValueChange={(d) => grupo.onChange(d.value)}>
                {grupo.opcoes.map((opcao) => (
                  <Menu.RadioItem key={opcao.valor} value={opcao.valor}>
                    <Menu.ItemIndicator />
                    {opcao.label}
                  </Menu.RadioItem>
                ))}
              </Menu.RadioItemGroup>
              <Menu.Separator />
            </Menu.ItemGroup>
          ))}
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

export { ChartMenu };

export type { ChartMenuOpcao, ChartMenuGrupo, ChartMenuAcao, ChartMenuProps } from './types/ChartMenu.types';
