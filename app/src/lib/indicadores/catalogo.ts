// Indicadores disponíveis no gráfico: o que cada um é, em que categoria fica e onde é desenhado
export type CategoriaIndicador = 'tendencia' | 'momento' | 'volatilidade' | 'volume';
// Sobreposto: desenhado sobre o preço. Painel: num painel próprio abaixo do gráfico
export type LocalIndicador = 'sobreposto' | 'painel';
export type IdIndicador = 'bollinger' | 'rsi' | 'macd' | 'estocastico' | 'atr' | 'mediaVolume';

// Linha de referência horizontal (ex.: 70 e 30 no RSI)
export type NivelIndicador = { valor: number; titulo: string };

export type DefinicaoIndicador = {
  id: IdIndicador;
  nome: string;
  categoria: CategoriaIndicador;
  local: LocalIndicador;
  parametros: Record<string, number>;
  // Cor padrão de cada linha, na ordem em que o cálculo as devolve
  cores: string[];
  niveis?: NivelIndicador[];
};

// Limites para manter o gráfico legível, sobretudo no celular
export const LIMITE_INDICADORES_LIGADOS = 5;
export const LIMITE_PAINEIS = 2;

export const CATALOGO_INDICADORES: DefinicaoIndicador[] = [
  {
    id: 'bollinger',
    nome: 'Bandas de Bollinger (2 desvios)',
    categoria: 'volatilidade',
    local: 'sobreposto',
    parametros: { periodo: 20, desvios: 2 },
    cores: ['#0072B2', '#6B6F7B', '#0072B2'],
  },
  {
    id: 'rsi',
    nome: 'RSI (14)',
    categoria: 'momento',
    local: 'painel',
    parametros: { periodo: 14 },
    cores: ['#B24700'],
    niveis: [
      { valor: 70, titulo: 'Sobrecomprada' },
      { valor: 30, titulo: 'Sobrevendida' },
    ],
  },
  {
    id: 'macd',
    nome: 'MACD (12, 26, 9)',
    categoria: 'tendencia',
    local: 'painel',
    parametros: { rapida: 12, lenta: 26, sinal: 9 },
    cores: ['#7F8C1A', '#0072B2', '#B24700'],
  },
  {
    id: 'estocastico',
    nome: 'Estocástico (14, 3, 3)',
    categoria: 'momento',
    local: 'painel',
    parametros: { periodoK: 14, suavizacaoK: 3, periodoD: 3 },
    cores: ['#0072B2', '#B24700'],
    niveis: [
      { valor: 80, titulo: 'Sobrecomprado' },
      { valor: 20, titulo: 'Sobrevendido' },
    ],
  },
  {
    id: 'atr',
    nome: 'ATR (14)',
    categoria: 'volatilidade',
    local: 'painel',
    parametros: { periodo: 14 },
    cores: ['#8C5A00'],
  },
  {
    id: 'mediaVolume',
    nome: 'Média de volume (20)',
    categoria: 'volume',
    local: 'painel',
    parametros: { periodo: 20 },
    cores: ['#5A6FD6'],
  },
];
