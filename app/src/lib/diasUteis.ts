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

// Dia de hoje no fuso do usuário, em UTC à meia-noite
const dataDeHoje = (agora: Date = new Date()): Date =>
  new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()));

const ehDiaUtil = (data: Date): boolean => {
  const diaDaSemana = data.getUTCDay();
  return diaDaSemana !== 0 && diaDaSemana !== 6 && !FERIADOS_B3.has(data.toISOString().slice(0, 10));
};

// Dias úteis de hoje até o vencimento, contando hoje e o vencimento; zero se o vencimento já passou
const diasUteisAte = (vencimento: string, agora: Date = new Date()): number => {
  const fim = dataDoTexto(vencimento);
  let dias = 0;
  for (let dia = dataDeHoje(agora); dia <= fim; dia = new Date(dia.getTime() + DIA_EM_MS)) {
    if (ehDiaUtil(dia)) dias += 1;
  }
  return dias;
};

export { diasUteisAte };
