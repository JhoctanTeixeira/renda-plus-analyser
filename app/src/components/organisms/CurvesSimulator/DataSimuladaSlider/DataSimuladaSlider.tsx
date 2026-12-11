import { useState } from 'react';
import { SliderField } from '../../../atoms/SliderField/SliderField';
import { somarDiasCorridos } from '../../../../lib/datas/diasUteis';
import type { DataSimuladaSliderProps } from './types/DataSimuladaSlider.types';

// Controle de passagem do tempo: o marcador e o rótulo andam na hora, e o gráfico só é recalculado ao soltar
const DataSimuladaSlider = ({ dataInicial, totalDias, valor, onSoltar }: DataSimuladaSliderProps) => {
  const [dias, setDias] = useState(valor);
  return (
    <SliderField
      valor={dias}
      onMudar={setDias}
      onSoltar={onSoltar}
      min={0}
      max={totalDias}
      step={1}
      label={`Data simulada: ${somarDiasCorridos(dataInicial, dias)}`}
    />
  );
};

export { DataSimuladaSlider };
