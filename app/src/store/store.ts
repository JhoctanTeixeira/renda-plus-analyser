import { configureStore } from '@reduxjs/toolkit';
import { calculadoraSlice, type CamposDaCalculadora } from './calculadoraSlice';
import { simuladorSlice, type EstadoDoSimulador } from './simuladorSlice';

// Chaves do localStorage: a simulação e a calculadora guardam entre visitas, como as curvas e a cesta do simulador
const CHAVE_SIMULADOR = 'simulador-store-v1';
const CHAVE_CALCULADORA = 'calculadora-store-v1';

// Lê o valor salvo; sem valor, JSON inválido ou sem localStorage, usa o padrão
const lerSalvo = <T extends object>(chave: string, padrao: T): T => {
  try {
    const salvo = localStorage.getItem(chave);
    if (salvo === null) return padrao;
    const lido: unknown = JSON.parse(salvo);
    return typeof lido === 'object' && lido !== null ? { ...padrao, ...lido } : padrao;
  } catch {
    return padrao;
  }
};

// Grava o valor; falhas (espaço cheio, navegador sem localStorage) são ignoradas
const gravar = (chave: string, valor: unknown) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // armazenamento indisponível: segue só em memória
  }
};

// Versões anteriores guardavam a posição única e a chave da cotação: esses campos saem ao carregar
const simuladorSalvo = (salvo: EstadoDoSimulador): EstadoDoSimulador => {
  const inicial = simuladorSlice.getInitialState();
  return {
    visao: salvo.visao ?? inicial.visao,
    modo: salvo.modo ?? inicial.modo,
    valores: salvo.valores ?? inicial.valores,
    pernaCompraTrava: salvo.pernaCompraTrava ?? inicial.pernaCompraTrava,
    chaveDaCompraTrava: salvo.chaveDaCompraTrava ?? inicial.chaveDaCompraTrava,
  };
};

const preloadedState = {
  simulador: simuladorSalvo(lerSalvo<EstadoDoSimulador>(CHAVE_SIMULADOR, simuladorSlice.getInitialState())),
  calculadora: lerSalvo<CamposDaCalculadora>(CHAVE_CALCULADORA, calculadoraSlice.getInitialState()),
};

// Store da página: simulador e calculadora de retorno, que continuam ao trocar de página e entre visitas
const store = configureStore({
  reducer: {
    simulador: simuladorSlice.reducer,
    calculadora: calculadoraSlice.reducer,
  },
  preloadedState,
});

// Grava só quando a fatia muda, para não escrever no localStorage a cada tecla
let anterior = store.getState();
store.subscribe(() => {
  const atual = store.getState();
  if (atual.simulador !== anterior.simulador) gravar(CHAVE_SIMULADOR, atual.simulador);
  if (atual.calculadora !== anterior.calculadora) gravar(CHAVE_CALCULADORA, atual.calculadora);
  anterior = atual;
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export { store };
