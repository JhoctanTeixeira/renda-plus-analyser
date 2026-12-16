export type Curva = { cor: string; nome: string; pontos: { S: number; v: number }[] };

// Linha de referência: vertical no preço (x) ou horizontal no resultado (y)
// Posição do rótulo: no topo ou na base da linha, para não se sobreporem
// Sem rótulo, a linha fica só tracejada (os valores já aparecem no resumo e nas pernas)
export type Referencia = { x?: number; y?: number; rotulo?: string; posicao?: 'topo' | 'base' };

export type LineChartProps = {
  curvas: Curva[];
  minS: number;
  maxS: number;
  precoAtual: number;
  referencias?: Referencia[];
};
