import { useMemo, useState } from 'react';
import { VALORES_VAZIOS, type ValoresSimulacao } from '../../../lib/simulador/valoresSimulacao';

// Prêmio, quantidade e strike escolhidos no simulador, compartilhados com a calculadora
const useValoresSimulacao = () => {
  const [valores, setValores] = useState<ValoresSimulacao>(VALORES_VAZIOS);
  return useMemo(() => ({ valores, publicar: setValores }), [valores]);
};

export { useValoresSimulacao };
