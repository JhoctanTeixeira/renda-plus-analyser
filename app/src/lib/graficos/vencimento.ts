// Início do dia do vencimento (dd/mm/aaaa), em segundos UTC, como os candles do gráfico
const tempoDoVencimento = (venc: string): number | null => {
  const partes = venc.split('/').map(Number);
  if (partes.length !== 3 || partes.some((n) => !Number.isInteger(n))) return null;
  const [dia, mes, ano] = partes;
  return Date.UTC(ano, mes - 1, dia) / 1000;
};

export { tempoDoVencimento };
