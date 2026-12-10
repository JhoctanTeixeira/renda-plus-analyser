export type Curva = { cor: string; nome: string; pontos: { S: number; v: number }[] };

export type LineChartProps = {
  curvas: Curva[];
  minS: number;
  maxS: number;
  precoAtual: number;
};
