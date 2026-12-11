import { Slider } from '@chakra-ui/react';
import type { SliderFieldProps } from './types/SliderField.types';

// Controle deslizante do Chakra com o rótulo visível acima
const SliderField = ({ valor, onMudar, onSoltar, min, max, step, label, largura }: SliderFieldProps) => (
  <Slider.Root
    size="sm"
    min={min}
    max={max}
    step={step}
    maxW={largura}
    value={[valor]}
    onValueChange={(d) => onMudar(d.value[0])}
    onValueChangeEnd={(d) => onSoltar?.(d.value[0])}
  >
    <Slider.Label>{label}</Slider.Label>
    <Slider.Control>
      <Slider.Track>
        <Slider.Range />
      </Slider.Track>
      <Slider.Thumbs />
    </Slider.Control>
  </Slider.Root>
);

export { SliderField };

export type { SliderFieldProps } from './types/SliderField.types';
