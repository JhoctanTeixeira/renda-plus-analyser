import type { CurvesSimulatorProps } from './CurvesSimulator.types';

// Argumentos do hook: os mesmos dados que o componente recebe por props
export type UseCurvesSimulatorArgs = Pick<CurvesSimulatorProps, 'mercado' | 'pernas' | 'modo' | 'curvas' | 'onCurvas' | 'dataInicial'>;
