import { ColorPicker as ChakraColorPicker, Portal, Stack, Tooltip, parseColor } from '@chakra-ui/react';
import type { ColorPickerProps } from './types/ColorPicker.types';
import { containerDeTelaCheia } from '../../../lib/tela/containerDeTelaCheia';

// Seletor de cor do Chakra: bolinha com a cor atual. Ao abrir: área de cor, conta-gotas, controles, código hex e cores prontas
const ColorPicker = ({ valor, onMudar, nomeAcessivel, cores, dentroDaTelaCheia = false, conteudoExtra }: ColorPickerProps) => (
  <ChakraColorPicker.Root
    size="sm"
    value={parseColor(valor)}
    onValueChange={(detalhe) => onMudar(detalhe.value.getChannelValue('alpha') >= 100 ? detalhe.value.toString('hex') : detalhe.value.toString('rgba'))}
    positioning={{ placement: 'bottom-start' }}
    onInteractOutside={(evento) => {
      // Clique num seletor vizinho abre a lista dele; o painel de cor não pode consumir esse clique
      const alvo = evento.detail.originalEvent.target;
      if (alvo instanceof Element && alvo.closest('[aria-haspopup="listbox"]')) evento.preventDefault();
    }}
    lazyMount
    unmountOnExit
  >
    <ChakraColorPicker.HiddenInput />
    <Tooltip.Root openDelay={200} positioning={{ placement: 'top' }}>
      <Tooltip.Trigger asChild>
        <ChakraColorPicker.Control h="8" w="8">
          <ChakraColorPicker.Trigger aria-label={nomeAcessivel} cursor="pointer" h="full" w="full" justifyContent="center" minH="8" minW="8" css={{ padding: "0", boxSizing: "border-box", height: "100%", width: "100%" }}>
            <ChakraColorPicker.ValueSwatch w="4" h="4" />
          </ChakraColorPicker.Trigger>
        </ChakraColorPicker.Control>
      </Tooltip.Trigger>
      <Portal container={containerDeTelaCheia(dentroDaTelaCheia)}>
        <Tooltip.Positioner>
          <Tooltip.Content maxW="xs" fontSize="xs" textTransform="none" letterSpacing="normal" fontWeight="normal">
            Escolher a cor da linha
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
    <Portal container={containerDeTelaCheia(dentroDaTelaCheia)}>
      <ChakraColorPicker.Positioner>
        <ChakraColorPicker.Content>
          <Stack gap={2}>
            <ChakraColorPicker.Area h="32" />
            <ChakraColorPicker.EyeDropper size="xs" variant="outline" />
            <ChakraColorPicker.Sliders />
            <ChakraColorPicker.Input />
            <ChakraColorPicker.SwatchGroup>
              {cores.map((cor) => (
                <ChakraColorPicker.SwatchTrigger key={cor} value={cor}>
                  <ChakraColorPicker.Swatch value={cor} w="5" h="5" />
                </ChakraColorPicker.SwatchTrigger>
              ))}
            </ChakraColorPicker.SwatchGroup>
            {conteudoExtra && (
              <Stack gap={2} borderTopWidth="1px" borderColor="border.subtle" pt={2}>
                {conteudoExtra}
              </Stack>
            )}
          </Stack>
        </ChakraColorPicker.Content>
      </ChakraColorPicker.Positioner>
    </Portal>
  </ChakraColorPicker.Root>
);

export { ColorPicker };

export type { ColorPickerProps } from './types/ColorPicker.types';
