import { useState } from 'react';
import { SliderField } from '../../../atoms/SliderField/SliderField';
import type { VolatilidadeSliderProps } from './types/VolatilidadeSlider.types';

// Controle de volatilidade: o marcador e o rótulo andam na hora, e o gráfico só é recalculado ao soltar
const VolatilidadeSlider = ({ valor, onSoltar }: VolatilidadeSliderProps) => {
  const [pct, setPct] = useState(valor);
  return (
    <SliderField
      valor={pct}
      onMudar={setPct}
      onSoltar={onSoltar}
      min={5}
      max={80}
      step={1}
      label={`Volatilidade escolhida: ${pct}%`}
    />
  );
};

export { VolatilidadeSlider };
