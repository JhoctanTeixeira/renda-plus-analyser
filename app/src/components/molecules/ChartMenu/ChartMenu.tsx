import type { ReactNode } from 'react';
import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { LuEllipsis } from 'react-icons/lu';

type ChartMenuOpcao = { valor: string; rotulo: string };

// Grupo de escolha única: aparece com marcação na opção ativa
type ChartMenuGrupo = {
  rotulo: string;
  valor: string;
  opcoes: ChartMenuOpcao[];
  onChange: (valor: string) => void;
};

type ChartMenuAcao = { valor: string; rotulo: string; icone?: ReactNode; onSelecionar: () => void };

type ChartMenuProps = {
  grupos: ChartMenuGrupo[];
  acoes: ChartMenuAcao[];
};

// Botão de três pontos com as opções do gráfico: grupos de escolha única e ações
const ChartMenu = ({ grupos, acoes }: ChartMenuProps) => (
  <Menu.Root positioning={{ placement: 'bottom-start' }}>
    <Menu.Trigger asChild>
      <IconButton size="sm" variant="outline" css={{ '& svg': { width: '4', height: '4' } }} colorPalette="pastelGreen" borderColor="border.emphasized" bg="bg.subtle" aria-label="Opções do gráfico" title="Opções do gráfico">
        <LuEllipsis />
      </IconButton>
    </Menu.Trigger>
    <Portal>
      <Menu.Positioner>
        <Menu.Content minW="56">
          {grupos.map((grupo) => (
            <Menu.ItemGroup key={grupo.rotulo}>
              <Menu.ItemGroupLabel>{grupo.rotulo}</Menu.ItemGroupLabel>
              <Menu.RadioItemGroup value={grupo.valor} onValueChange={(d) => grupo.onChange(d.value)}>
                {grupo.opcoes.map((opcao) => (
                  <Menu.RadioItem key={opcao.valor} value={opcao.valor}>
                    <Menu.ItemIndicator />
                    {opcao.rotulo}
                  </Menu.RadioItem>
                ))}
              </Menu.RadioItemGroup>
              <Menu.Separator />
            </Menu.ItemGroup>
          ))}
          {acoes.map((acao) => (
            <Menu.Item key={acao.valor} value={acao.valor} onClick={acao.onSelecionar}>
              {acao.icone}
              {acao.rotulo}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Positioner>
    </Portal>
  </Menu.Root>
);

export { ChartMenu };
export type { ChartMenuAcao, ChartMenuGrupo, ChartMenuOpcao, ChartMenuProps };
