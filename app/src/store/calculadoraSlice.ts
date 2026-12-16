import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// Campos da calculadora de retorno na store: continuam ao trocar de página
export type CamposDaCalculadora = {
  premio: string;
  qtd: string;
  strike: string;
  garantiaManual: string;
  preco: string;
  recompra: string;
  // Dias digitados pelo usuário; nulo enquanto o campo segue o vencimento do simulador
  dias: string | null;
  // Trava de proteção desligada por padrão: a calculadora mostra só a PUT vendida até o usuário ligá-la
  mostrarTrava: boolean;
};

const camposIniciais: CamposDaCalculadora = {
  premio: '',
  qtd: '',
  strike: '',
  garantiaManual: '',
  preco: '',
  recompra: '',
  dias: null,
  mostrarTrava: false,
};

const calculadoraSlice = createSlice({
  name: 'calculadora',
  initialState: camposIniciais,
  reducers: {
    setPremio: (state, action: PayloadAction<string>) => {
      state.premio = action.payload;
    },
    setQtd: (state, action: PayloadAction<string>) => {
      state.qtd = action.payload;
    },
    setStrike: (state, action: PayloadAction<string>) => {
      state.strike = action.payload;
    },
    setGarantiaManual: (state, action: PayloadAction<string>) => {
      state.garantiaManual = action.payload;
    },
    setPreco: (state, action: PayloadAction<string>) => {
      state.preco = action.payload;
    },
    setRecompra: (state, action: PayloadAction<string>) => {
      state.recompra = action.payload;
    },
    setDias: (state, action: PayloadAction<string | null>) => {
      state.dias = action.payload;
    },
    setMostrarTrava: (state, action: PayloadAction<boolean>) => {
      state.mostrarTrava = action.payload;
    },
    // Prêmio, quantidade e strike do simulador entram na calculadora; o vencimento novo volta a contar os dias
    sincronizarComSimulador: (state, action: PayloadAction<{ premio: string; qtd: string; strike: string; zerarDias: boolean }>) => {
      state.premio = action.payload.premio;
      state.qtd = action.payload.qtd;
      state.strike = action.payload.strike;
      if (action.payload.zerarDias) state.dias = null;
    },
  },
});

export const { setPremio, setQtd, setStrike, setGarantiaManual, setPreco, setRecompra, setDias, setMostrarTrava, sincronizarComSimulador } =
  calculadoraSlice.actions;
export { calculadoraSlice };
