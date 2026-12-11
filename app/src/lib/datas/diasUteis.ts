// Feriados e dias sem pregão da B3 (Ofício Circular 057/2026-VNC e comunicado de Natal e Ano-Novo de 2026).
// Os dias de 2027 a partir de outubro seguem a lista de 12 dias sem pregão de 2027 divulgada pela B3.
const FERIADOS_B3 = new Set([
  '2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-02-08', '2027-02-09',
  '2027-03-26', '2027-04-21', '2027-05-27', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15',
  '2027-12-24', '2027-12-31',
]);

const DIA_EM_MS = 24 * 60 * 60 * 1000;

// Data do texto dd/mm/aaaa em UTC, à meia-noite, para contar dias sem depender do fuso do navegador
const dataDoTexto = (texto: string): Date => {
  const [dia, mes, ano] = texto.split('/').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
};

const ehDiaUtil = (data: Date): boolean => {
  const diaDaSemana = data.getUTCDay();
  return diaDaSemana !== 0 && diaDaSemana !== 6 && !FERIADOS_B3.has(data.toISOString().slice(0, 10));
};

// Data de hoje no formato dd/mm/aaaa
const hojeComoTexto = (agora: Date = new Date()): string => {
  const dia = String(agora.getDate()).padStart(2, '0');
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${agora.getFullYear()}`;
};

// Soma dias corridos a uma data dd/mm/aaaa e devolve a nova data no mesmo formato
const somarDiasCorridos = (texto: string, dias: number): string => {
  const data = new Date(dataDoTexto(texto).getTime() + dias * DIA_EM_MS);
  const dia = String(data.getUTCDate()).padStart(2, '0');
  const mes = String(data.getUTCMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getUTCFullYear()}`;
};

// Dias corridos entre duas datas dd/mm/aaaa; zero se o fim vem antes do início
const diasCorridosEntre = (inicio: string, fim: string): number =>
  Math.max(0, Math.round((dataDoTexto(fim).getTime() - dataDoTexto(inicio).getTime()) / DIA_EM_MS));

const DATA_DO_TEXTO = /^\d{2}\/\d{2}\/\d{4}$/;

// Dias úteis de hoje até o vencimento, contando os dois (a mesma contagem do simulador); nulo se o vencimento está incompleto ou já passou
const diasUteisAteVencimento = (vencimento: string, hoje: string): number | null => {
  if (!DATA_DO_TEXTO.test(vencimento) || dataDoTexto(vencimento) < dataDoTexto(hoje)) return null;
  return diasUteisEntre(hoje, vencimento);
};

// Dias úteis entre duas datas dd/mm/aaaa, contando as duas; zero se o fim vem antes do início
const diasUteisEntre = (inicio: string, fim: string): number => {
  const ultimo = dataDoTexto(fim);
  let dias = 0;
  for (let dia = dataDoTexto(inicio); dia <= ultimo; dia = new Date(dia.getTime() + DIA_EM_MS)) {
    if (ehDiaUtil(dia)) dias += 1;
  }
  return dias;
};

// Dias úteis de hoje até o vencimento, contando hoje e o vencimento; zero se o vencimento já passou
const diasUteisAte = (vencimento: string, agora: Date = new Date()): number => diasUteisEntre(hojeComoTexto(agora), vencimento);

export { ehDiaUtil, diasUteisAteVencimento, diasUteisAte, diasUteisEntre, diasCorridosEntre, hojeComoTexto, somarDiasCorridos };
