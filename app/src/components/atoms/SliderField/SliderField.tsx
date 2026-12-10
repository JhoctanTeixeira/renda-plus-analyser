import { Slider } from '@chakra-ui/react';

type SliderFieldProps = {
  valor: number;
  onMudar: (valor: number) => void;
  min: number;
  max: number;
  step: number;
  label: string;
  largura?: string;
};

// Controle deslizante do Chakra com o rótulo visível acima
const SliderField = ({ valor, onMudar, min, max, step, label, largura }: SliderFieldProps) => (
  <Slider.Root
    size="sm"
    min={min}
    max={max}
    step={step}
    maxW={largura}
    value={[valor]}
    onValueChange={(d) => onMudar(d.value[0])}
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
export type { SliderFieldProps };
