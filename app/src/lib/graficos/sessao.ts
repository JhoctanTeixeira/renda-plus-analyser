// Dia civil de Brasília de um instante em segundos Unix (UTC-3; o Brasil não tem horário de verão desde 2019)
export const diaDeBrasilia = (segundos: number): string => new Date((segundos - 3 * 3600) * 1000).toISOString().slice(0, 10);

// Primeiro candle do último dia com candles (o pregão mais recente); null sem candles
export const inicioDoUltimoDia = (candles: { time: number }[]): number | null => {
  const ultimo = candles[candles.length - 1];
  if (!ultimo) return null;
  const dia = diaDeBrasilia(ultimo.time);
  const primeiro = candles.find((c) => diaDeBrasilia(c.time) === dia);
  return primeiro ? primeiro.time : null;
};
