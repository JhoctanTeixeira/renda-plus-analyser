import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { View } from '../components/organisms/Simulator/types/Simulator.types';
import { INITIAL_STATE } from '../components/organisms/Simulator/types/useSimulador.types';
import type { SimulatorMode } from '../lib/simulador/curvas';
import { VALORES_VAZIOS, type ValoresSimulacao } from '../lib/simulador/valoresSimulacao';
import type { SimulatorState } from '../lib/simulador/simulator';
import { PERNA_COMPRA_PADRAO, type PernaCompraTrava } from '../lib/simulador/trava';

// Estado do simulador na store: continua ao trocar de página, enquanto o app estiver aberto
export type EstadoDoSimulador = {
  visao: View | null;
  estado: SimulatorState;
  modo: SimulatorMode;
  // Cotação já aplicada ao simulador (ativo|preço): impede reaplicar o strike sugerido ao voltar à página
  chaveSincronizada: string;
  // Valores publicados para o gráfico e a calculadora: na store, a publicação ao voltar é igual à guardada
  valores: ValoresSimulacao;
  // Perna comprada da trava; a vendida é a própria posição do simulador
  pernaCompraTrava: PernaCompraTrava;
  // Venda para a qual a perna comprada foi digitada; se a venda mudar, a compra volta à sugestão
  chaveDaCompraTrava: string;
};

const estadoInicial: EstadoDoSimulador = {
  visao: null,
  estado: INITIAL_STATE,
  modo: 'datas',
  chaveSincronizada: '',
  valores: VALORES_VAZIOS,
  pernaCompraTrava: PERNA_COMPRA_PADRAO,
  chaveDaCompraTrava: '',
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
    setPernaCompraTrava: (state, action: PayloadAction<{ compra: PernaCompraTrava; chaveDaVenda: string }>) => {
      state.pernaCompraTrava = action.payload.compra;
      state.chaveDaCompraTrava = action.payload.chaveDaVenda;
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

export const { setVisao, setModo, setPernaCompraTrava, atualizarEstado, aplicarCotacao, publicarValores } = simuladorSlice.actions;
export { simuladorSlice };
