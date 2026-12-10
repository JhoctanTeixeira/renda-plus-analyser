import type { SimulatorState } from '../../../../lib/simulador/simulator';

// Estado inicial do simulador: PETR4 com os campos vazios
export const INITIAL_STATE: SimulatorState = {
  ativo: 'PETR4',
  cotacao: '',
  juros: '',
  lado: 'venda',
  tipo: 'put',
  venc: '19/02/2027',
  strike: 37.48,
  qtd: '',
  entrada: '',
  vol: '',
};
