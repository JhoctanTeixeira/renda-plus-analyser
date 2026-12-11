import { ehDiaUtil } from '../datas/diasUteis';

// Brasília está em UTC-3 o ano inteiro desde o fim do horário de verão (2019)
const DESLOCAMENTO_BRASILIA_MS = 3 * 60 * 60_000;
// Pregão da B3: 10h às 17h30 de Brasília, em dias úteis
const MINUTO_ABERTURA = 10 * 60;
const MINUTO_FECHAMENTO = 17 * 60 + 30;
// A brapi publica um novo horário de negócio no segundo 30 de cada minuto; a consulta cai 10 s depois do minuto seguinte
const ESPERA_APOS_NEGOCIO_MS = 70_000;
const ESPERA_REPETICAO_MS = 10_000;
const ESPERA_PADRAO_MS = 60_000;
// Horário de negócio mais velho que isso (ex.: ativo sem negócios) volta à consulta de um minuto
const LIMITE_HORARIO_ANTIGO_MS = 5 * 60_000;

// Relógio de Brasília: o horário deslocado, lido com getUTC*
const emBrasilia = (agora: number): Date => new Date(agora - DESLOCAMENTO_BRASILIA_MS);

// Se o pregão está aberto agora (dia útil e entre 10h e 17h30 de Brasília)
const estaNoPregao = (agora: number): boolean => {
  const brasilia = emBrasilia(agora);
  const minuto = brasilia.getUTCHours() * 60 + brasilia.getUTCMinutes();
  return ehDiaUtil(brasilia) && minuto >= MINUTO_ABERTURA && minuto < MINUTO_FECHAMENTO;
};

// Milissegundos até a próxima abertura do pregão; zero se já está aberto
const esperaAtePregao = (agora: number): number => {
  if (estaNoPregao(agora)) return 0;
  const brasilia = emBrasilia(agora);
  for (let dias = 0; dias <= 10; dias++) {
    const dia = new Date(Date.UTC(brasilia.getUTCFullYear(), brasilia.getUTCMonth(), brasilia.getUTCDate() + dias));
    if (!ehDiaUtil(dia)) continue;
    // 10h de Brasília são 13h UTC
    const abertura = Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate(), 10) + DESLOCAMENTO_BRASILIA_MS;
    if (abertura > agora) return abertura - agora;
  }
  return ESPERA_PADRAO_MS;
};

// Milissegundos até a próxima consulta da cotação, a partir do horário do último negócio recebido
const esperaProximaCotacao = (horarioUltimoNegocio: string | null, agora: number): number => {
  if (!horarioUltimoNegocio) return ESPERA_PADRAO_MS;
  const ultimo = Date.parse(horarioUltimoNegocio);
  if (!Number.isFinite(ultimo) || agora - ultimo > LIMITE_HORARIO_ANTIGO_MS) return ESPERA_PADRAO_MS;
  const alvo = ultimo + ESPERA_APOS_NEGOCIO_MS;
  return alvo > agora ? alvo - agora : ESPERA_REPETICAO_MS;
};

// Hora de Brasília (hh:mm:ss) do horário de negócio recebido da brapi
const horaDeBrasilia = (horarioUltimoNegocio: string): string => {
  const brasilia = emBrasilia(Date.parse(horarioUltimoNegocio));
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${dois(brasilia.getUTCHours())}:${dois(brasilia.getUTCMinutes())}:${dois(brasilia.getUTCSeconds())}`;
};

export { estaNoPregao, esperaAtePregao, esperaProximaCotacao, horaDeBrasilia };
