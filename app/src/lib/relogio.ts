const dois = (n: number) => String(n).padStart(2, '0');

// Hora local no formato hh:mm:ss
const formatarHora = (data: Date): string => `${dois(data.getHours())}:${dois(data.getMinutes())}:${dois(data.getSeconds())}`;

// Fuso no formato UTC-3 (ou UTC+5:30), a partir do deslocamento do navegador
const rotuloFuso = (data: Date): string => {
  const minutos = -data.getTimezoneOffset();
  const sinal = minutos < 0 ? '-' : '+';
  const absoluto = Math.abs(minutos);
  const horas = Math.floor(absoluto / 60);
  const resto = absoluto % 60;
  return `UTC${sinal}${horas}${resto ? ':' + dois(resto) : ''}`;
};

export { formatarHora, rotuloFuso };
