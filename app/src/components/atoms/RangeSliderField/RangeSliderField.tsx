import { Flex, Slider, Text } from '@chakra-ui/react';
import type { RangeSliderFieldProps } from './types/RangeSliderField.types';

// Controle deslizante de faixa do Chakra: dois marcadores, com o valor de cada um escrito acima
const RangeSliderField = ({ valor, onMudar, min, max, step, label, formatar, desabilitado, largura }: RangeSliderFieldProps) => (
  <Slider.Root
    size="sm"
    min={min}
    max={max}
    step={step}
    maxW={largura}
    value={valor}
    disabled={desabilitado}
    onValueChange={(d) => onMudar([d.value[0], d.value[1]])}
  >
    <Flex justify="space-between" align="baseline" gap={2}>
      <Slider.Label>{label}</Slider.Label>
      <Text fontSize="sm" fontWeight="semibold">
        {formatar(valor[0])} – {formatar(valor[1])}
      </Text>
    </Flex>
    <Slider.Control>
      <Slider.Track>
        <Slider.Range />
      </Slider.Track>
      <Slider.Thumbs />
    </Slider.Control>
  </Slider.Root>
);

export { RangeSliderField };
