import { useCallback, useMemo } from 'react';
import type { ValoresSimulacao } from '../../../lib/simulador/valoresSimulacao';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { publicarValores } from '../../../store/simuladorSlice';

// Prêmio, quantidade e strike escolhidos no simulador, compartilhados com a calculadora; ficam na store, então continuam ao trocar de página
const useValoresSimulacao = () => {
  const dispatch = useAppDispatch();
  const valores = useAppSelector((s) => s.simulador.valores);
  // Função estável: o simulador a usa em um efeito, e uma troca de identidade a cada publicação faria um laço
  const publicar = useCallback((novo: ValoresSimulacao) => dispatch(publicarValores(novo)), [dispatch]);
  return useMemo(() => ({ valores, publicar }), [valores, publicar]);
};

export { useValoresSimulacao };
