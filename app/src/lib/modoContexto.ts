import { createContext } from 'react';
import type { Modo } from './modo';

type ContextoModo = { modo: Modo; alternar: () => void };

const ContextoModoApp = createContext<ContextoModo>({ modo: 'escuro', alternar: () => {} });

export { ContextoModoApp };
export type { ContextoModo };
