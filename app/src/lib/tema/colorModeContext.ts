import { createContext } from 'react';
import type { Modo } from './colorMode';

type ContextoModo = { modo: Modo; alternar: () => void };

const ColorModeContext = createContext<ContextoModo>({ modo: 'escuro', alternar: () => {} });

export { ColorModeContext };
export type { ContextoModo };
