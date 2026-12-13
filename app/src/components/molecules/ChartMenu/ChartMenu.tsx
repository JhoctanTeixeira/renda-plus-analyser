import { Box, Menu, Portal } from '@chakra-ui/react';
import { LuEllipsis } from 'react-icons/lu';
import type { ChartMenuProps } from './types/ChartMenu.types';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { BotaoBarra } from '../../atoms/BotaoBarra/BotaoBarra';

// Grupo de escolha única: aparece com marcação na opção ativa

// Botão de três pontos com as opções do gráfico: grupos de escolha única e ações
// Margem da âncora em relação ao canto do gráfico
const MARGEM_CANTO = 8;

// Canto superior esquerdo de um elemento, como âncora de tamanho zero, com uma pequena margem
const canto = (elemento: HTMLElement) => {
  const r = elemento.getBoundingClientRect();
  return { x: r.left + MARGEM_CANTO, y: r.top + MARGEM_CANTO, width: 0, height: 0 };
};

const ChartMenu = ({ grupos, camadas = [], indicadores = [], acoes, dentroDaTelaCheia = false, ancora }: ChartMenuProps) => (
  <Menu.Root positioning={{ placement: 'bottom-start', getAnchorRect: () => (ancora?.current ? canto(ancora.current) : null) }}>
    <Menu.Trigger asChild>
      <Box as="span" display="inline-flex">
        <InfoTooltip texto="Opções do gráfico" sublinhado={false}>
          <BotaoBarra ariaLabel="Opções do gráfico" boxSize="8" rounded="lg">
            <LuEllipsis />
          </BotaoBarra>
        </InfoTooltip>
      </Box>
    </Menu.Trigger>
    <Portal disabled={dentroDaTelaCheia}>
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
          {indicadores.map((grupo) => (
            <Menu.ItemGroup key={grupo.categoria}>
              <Menu.ItemGroupLabel>{grupo.categoria}</Menu.ItemGroupLabel>
              {grupo.itens.map((indicador) => (
                <Menu.CheckboxItem
                  key={indicador.valor}
                  value={indicador.valor}
                  checked={indicador.marcado}
                  disabled={indicador.desabilitado}
                  onCheckedChange={(marcado) => indicador.onMudar(marcado === true)}
                >
                  <Menu.ItemIndicator />
                  {indicador.label}
                </Menu.CheckboxItem>
              ))}
              <Menu.Separator />
            </Menu.ItemGroup>
          ))}
          {camadas.length > 0 && (
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>Camadas</Menu.ItemGroupLabel>
              {camadas.map((camada) => (
                <Menu.CheckboxItem
                  key={camada.valor}
                  value={camada.valor}
                  checked={camada.marcado}
                  onCheckedChange={(marcado) => camada.onMudar(marcado === true)}
                >
                  <Menu.ItemIndicator />
                  {camada.label}
                </Menu.CheckboxItem>
              ))}
              <Menu.Separator />
            </Menu.ItemGroup>
          )}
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
