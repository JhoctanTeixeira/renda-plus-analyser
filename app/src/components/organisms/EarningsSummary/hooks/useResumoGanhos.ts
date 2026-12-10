import { useState } from 'react';
import { OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS, type Operacao } from '../../../../lib/financas/operations';
import { ganhosDasOperacoes, ganhosPorCorte, indicadoresDeGanhos, type Corte } from '../../../../lib/financas/ganhos';
import { usePersistido } from '../../../../lib/persistencia/hooks/usePersistido';

// Ganhos das operações salvas, com o corte escolhido (ativo, mês ou tipo) e os indicadores
const useResumoGanhos = () => {
  const [linhas] = usePersistido<Operacao[]>(OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS);
  const [corte, setCorte] = useState<Corte>('ativo');

  const itens = ganhosDasOperacoes(linhas);
  const indicadores = indicadoresDeGanhos(itens);
  const listaDoCorte = ganhosPorCorte(itens, corte);
  const maximo = Math.max(...listaDoCorte.map(([, v]) => Math.abs(v)), 1);

  return { corte, setCorte, indicadores, listaDoCorte, maximo };
};

export { useResumoGanhos };
