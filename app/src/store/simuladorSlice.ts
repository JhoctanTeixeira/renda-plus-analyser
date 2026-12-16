import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { View } from '../components/organisms/Simulator/types/Simulator.types';
import { INITIAL_STATE } from '../components/organisms/Simulator/types/useSimulador.types';
import type { SimulatorMode } from '../lib/simulador/curvas';
import { VALORES_VAZIOS, type ValoresSimulacao } from '../lib/simulador/valoresSimulacao';
import type { SavedLeg, SimulatorState } from '../lib/simulador/simulator';
import { PERNAS_TRAVA_PADRAO } from '../lib/simulador/trava';

// Estado do simulador na store: continua ao trocar de página, enquanto o app estiver aberto
export type EstadoDoSimulador = {
  visao: View | null;
  estado: SimulatorState;
  modo: SimulatorMode;
  // Cotação já aplicada ao simulador (ativo|preço): impede reaplicar o strike sugerido ao voltar à página
  chaveSincronizada: string;
  // Valores publicados para o gráfico e a calculadora: na store, a publicação ao voltar é igual à guardada
  valores: ValoresSimulacao;
  // Duas pernas da trava: [venda, compra], no mesmo vencimento
  pernasTrava: SavedLeg[];
};

const estadoInicial: EstadoDoSimulador = {
  visao: null,
  estado: INITIAL_STATE,
  modo: 'datas',
  chaveSincronizada: '',
  valores: VALORES_VAZIOS,
  pernasTrava: PERNAS_TRAVA_PADRAO,
};

const simuladorSlice = createSlice({
  name: 'simulador',
  initialState: estadoInicial,
  reducers: {
    setVisao: (state, action: PayloadAction<View | null>) => {
      state.visao = action.payload;
    },
    setModo: (state, action: PayloadAction<SimulatorMode>) => {
      state.modo = action.payload;
    },
    setPernasTrava: (state, action: PayloadAction<SavedLeg[]>) => {
      state.pernasTrava = action.payload;
    },
    publicarValores: (state, action: PayloadAction<ValoresSimulacao>) => {
      // Só troca a referência quando algum campo mudou; senão a publicação repetida não re-renderiza ninguém
      const atual = state.valores;
      const novo = action.payload;
      const iguais = (Object.keys(novo) as (keyof ValoresSimulacao)[]).every((campo) => atual[campo] === novo[campo]);
      if (!iguais) state.valores = novo;
    },
    atualizarEstado: (state, action: PayloadAction<Partial<SimulatorState>>) => {
      state.estado = { ...state.estado, ...action.payload };
    },
    // Cotação nova: preço e strike sugerido entram juntos, e a chave marca que essa cotação já foi aplicada
    aplicarCotacao: (state, action: PayloadAction<{ chave: string; cotacao: string; strike: number }>) => {
      state.chaveSincronizada = action.payload.chave;
      state.estado = { ...state.estado, cotacao: action.payload.cotacao, strike: action.payload.strike };
    },
  },
});

export const { setVisao, setModo, setPernasTrava, atualizarEstado, aplicarCotacao, publicarValores } = simuladorSlice.actions;
export { simuladorSlice };
