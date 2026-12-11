import type { Tipo } from '../financas/blackScholes';
import { formatBRL, formatNumber, parseBR } from '../formatacao/numbers';
import { type SimulatorState } from '../simulador/simulator';
import { EXPIRATIONS } from '../simulador/vencimentos';

// Situação do strike em relação ao preço do ativo, como vem da coluna A/I/OTM da planilha
type Situacao = 'ITM' | 'ATM' | 'OTM';
const SITUACOES: Situacao[] = ['ITM', 'ATM', 'OTM'];

// Opção lida de uma planilha de cotações da B3, já convertida para números
type OpcaoImportada = {
  ticker: string;
  tipo: Tipo;
  mes: number;
  strike: number;
  situacao: Situacao | null;
  premio: number | null;
  volImplicita: number | null;
  negocios: number | null;
  precoAcao: number | null;
  dataUltimoNegocio: string | null;
  // Campos do formato Opções.Net. Opcionais porque opções salvas antes deles não os têm
  distancia?: number | null;
  vencimento?: string | null;
  diasVencimento?: number | null;
  premioPercentual?: number | null;
  diasAtras?: number | null;
  volumeTotal?: number | null;
  // Colunas do formato da B3 que o Opções.Net não traz. Opcionais pelo mesmo motivo
  fm?: string | null;
  modelo?: string | null;
  variacao?: number | null;
  delta?: number | null;
  gamma?: number | null;
  thetaDolar?: number | null;
  thetaPercentual?: number | null;
  vega?: number | null;
  iq?: number | null;
  coberto?: number | null;
  travado?: number | null;
  descoberto?: number | null;
  titulares?: number | null;
  lancadores?: number | null;
};

type ResultadoImportacao = { opcoes: OpcaoImportada[]; ignoradas: number };

// Quinta letra do código: A a L são calls e M a X são puts, de janeiro (A ou M) a dezembro (L ou X)
const LETRAS_DE_SERIE = 'ABCDEFGHIJKLMNOPQRSTUVWX';

const COLUNAS_OBRIGATORIAS = ['ticker', 'strike'] as const;

// Campos que só o formato da B3 traz, com o cabeçalho da coluna já normalizado
const CABECALHOS_EXTRAS = {
  fm: 'f.m.',
  modelo: 'mod.',
  variacao: 'var. (%)',
  delta: 'delta',
  gamma: 'gamma',
  thetaDolar: 'theta ($)',
  thetaPercentual: 'theta (%)',
  vega: 'vega',
  iq: 'iq',
  coberto: 'coberto',
  travado: 'travado',
  descoberto: 'descob.',
  titulares: 'tit.',
  lancadores: 'lanc.',
} as const;

type CampoExtra = keyof typeof CABECALHOS_EXTRAS;

// Cada formato de planilha dá nome diferente às mesmas colunas. Valores em centavos (strike e prêmio sem vírgula) são divididos por 100.
type LayoutPlanilha = {
  ticker: string;
  strike: string;
  situacao: string | null;
  premio: string;
  vol: string;
  dist: string;
  negocios: string;
  data: string;
  vencimento: string | null;
  diasVencimento: string | null;
  premioPercentual: string | null;
  diasAtras: string | null;
  volumeTotal: string | null;
  centavos: boolean;
  extras: Partial<Record<CampoExtra, string>>;
};

// Cabeçalhos já normalizados (sem acento, minúsculas)
const LAYOUTS_PLANILHA: LayoutPlanilha[] = [
  {
    ticker: 'ticker',
    strike: 'strike',
    situacao: 'a/i/otm',
    premio: 'ultimo',
    vol: 'vol. impl. (%)',
    dist: 'dist. (%) do strike',
    negocios: 'num. de neg.',
    data: 'data/hora',
    vencimento: null,
    diasVencimento: null,
    premioPercentual: null,
    diasAtras: null,
    volumeTotal: 'vol. financeiro',
    centavos: false,
    extras: CABECALHOS_EXTRAS,
  },
  {
    ticker: 'opcao',
    strike: 'strike',
    situacao: null,
    premio: 'preco fechamento',
    vol: 'vol. impl. ult. negocio',
    dist: 'distancia % do strike',
    negocios: 'numero de negocios',
    data: 'ultimo negocio',
    vencimento: 'vencimento',
    diasVencimento: 'dias corridos p/ vencimento',
    premioPercentual: 'premio como % da ultima cotacao',
    diasAtras: 'dias atras',
    volumeTotal: 'volume total negociado',
    centavos: true,
    extras: {},
  },
];

type IndicesColunas = {
  ticker: number;
  strike: number;
  situacao: number;
  premio: number;
  vol: number;
  dist: number;
  negocios: number;
  data: number;
  vencimento: number;
  diasVencimento: number;
  premioPercentual: number;
  diasAtras: number;
  volumeTotal: number;
  centavos: boolean;
  extras: Record<CampoExtra, number>;
};

// Texto de uma célula, sem espaços nas pontas (célula vazia vira "")
const textoDaCelula = (valor: unknown): string => {
  if (valor === null || valor === undefined) return '';
  return String(valor).trim();
};

// Nome de coluna sem acento, sem espaço extra e em minúsculas: "Último" vira "ultimo"
const normalizarCabecalho = (texto: string): string =>
  texto.replace(/ /g, ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

// Número de uma célula: aceita número da planilha ou texto digitado no padrão brasileiro ("-7,05%")
const numeroDaCelula = (valor: unknown): number | null => {
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : null;
  if (typeof valor !== 'string') return null;
  const numero = parseBR(valor.replace('%', ''));
  return Number.isFinite(numero) ? numero : null;
};

// Data da célula em dd/mm/aaaa. Datas do .xlsx chegam como meia-noite UTC, por isso leitura em UTC.
const dataDaCelula = (valor: unknown): string | null => {
  if (valor instanceof Date) {
    const dia = String(valor.getUTCDate()).padStart(2, '0');
    const mes = String(valor.getUTCMonth() + 1).padStart(2, '0');
    return `${dia}/${mes}/${valor.getUTCFullYear()}`;
  }
  const casamento = /^(\d{2}\/\d{2}\/\d{4})/.exec(textoDaCelula(valor));
  return casamento ? casamento[1] : null;
};

// Percentuais vêm como fração (0,3171) ou em pontos (31,71): valores acima de 1 são convertidos para fração
const fracaoDoPercentual = (valor: number | null): number | null => {
  if (valor === null) return null;
  return Math.abs(valor) > 1 ? valor / 100 : valor;
};

// A coluna "Dist. (%) do Strike" é K ÷ S − 1, então S = K ÷ (1 + Dist.)
const precoAcaoPelaDistancia = (strike: number, distancia: number | null): number | null => {
  if (distancia === null || 1 + distancia <= 0) return null;
  return Math.round((strike / (1 + distancia)) * 100) / 100;
};

// Tipo e mês da série pelo código (ex.: PETRN389 é put de fevereiro). Séries semanais e códigos fora do padrão devolvem null.
const interpretarTicker = (ticker: string): { tipo: Tipo; mes: number } | null => {
  const casamento = /^[A-Z]{4}([A-X])\d+$/.exec(ticker.trim().toUpperCase());
  if (!casamento) return null;
  const indice = LETRAS_DE_SERIE.indexOf(casamento[1]);
  return { tipo: indice < 12 ? 'call' : 'put', mes: (indice % 12) + 1 };
};

// Vencimento da lista da plataforma no mês da série. Prefere a 3ª sexta-feira (dia 15 a 21), que é o vencimento mensal da B3.
const mesDoVencimento = (mes: number): string | null => {
  const datas = EXPIRATIONS.filter((data) => Number(data.slice(3, 5)) === mes);
  if (datas.length === 0) return null;
  const terceiraSexta = datas.find((data) => {
    const dia = Number(data.slice(0, 2));
    return dia >= 15 && dia <= 21;
  });
  return terceiraSexta ?? datas[0];
};

// Acha as colunas pelo nome do cabeçalho, sem depender da posição; colunas opcionais ausentes valem -1
const acharColunas = (cabecalho: string[], layout: LayoutPlanilha): IndicesColunas => {
  const indice = (nome: string | null) => (nome === null ? -1 : cabecalho.indexOf(nome));
  const extras = Object.fromEntries((Object.keys(CABECALHOS_EXTRAS) as CampoExtra[]).map((campo) => [campo, indice(layout.extras[campo] ?? null)])) as Record<
    CampoExtra,
    number
  >;
  const colunas: IndicesColunas = {
    ticker: indice(layout.ticker),
    strike: indice(layout.strike),
    situacao: indice(layout.situacao),
    premio: indice(layout.premio),
    vol: indice(layout.vol),
    dist: indice(layout.dist),
    negocios: indice(layout.negocios),
    data: indice(layout.data),
    vencimento: indice(layout.vencimento),
    diasVencimento: indice(layout.diasVencimento),
    premioPercentual: indice(layout.premioPercentual),
    diasAtras: indice(layout.diasAtras),
    volumeTotal: indice(layout.volumeTotal),
    centavos: layout.centavos,
    extras,
  };
  const faltando = COLUNAS_OBRIGATORIAS.filter((nome) => colunas[nome] < 0);
  if (faltando.length > 0) {
    throw new Error('Não encontrei a coluna ' + faltando.map((nome) => (nome === 'ticker' ? 'Ticker' : 'Strike')).join(' e ') + ' na planilha.');
  }
  return colunas;
};

// Formato Opções.Net: número em centésimos de percentual (-7941 é -79,41%) e texto em percentual ("+150,07" é 150,07%)
const fracaoDaDistanciaCentavos = (valor: unknown): number | null => {
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor / 10000 : null;
  const numero = numeroDaCelula(valor);
  return numero === null ? null : numero / 100;
};

const dividirSe = (valor: number | null, divisor: number): number | null => (valor === null ? null : valor / divisor);

const celula = (linha: unknown[], indice: number): unknown => (indice < 0 ? null : linha[indice]);

// ITM, ATM ou OTM da célula; qualquer outro texto vira null
const situacaoDaCelula = (valor: unknown): Situacao | null => {
  const texto = textoDaCelula(valor).toUpperCase();
  return SITUACOES.find((situacao) => situacao === texto) ?? null;
};

// Texto da célula, ou null quando vazia
const textoOuNulo = (valor: unknown): string | null => {
  const texto = textoDaCelula(valor);
  return texto === '' ? null : texto;
};

// Colunas que só o formato da B3 traz: F.M. e Mod. são texto; Var. (%) e Theta (%) são percentuais
const camposExtras = (linha: unknown[], colunas: IndicesColunas): Partial<OpcaoImportada> => {
  const numero = (campo: Exclude<CampoExtra, 'fm' | 'modelo'>) => numeroDaCelula(celula(linha, colunas.extras[campo]));
  return {
    fm: textoOuNulo(celula(linha, colunas.extras.fm)),
    modelo: textoOuNulo(celula(linha, colunas.extras.modelo)),
    variacao: fracaoDoPercentual(numero('variacao')),
    delta: numero('delta'),
    gamma: numero('gamma'),
    thetaDolar: numero('thetaDolar'),
    thetaPercentual: fracaoDoPercentual(numero('thetaPercentual')),
    vega: numero('vega'),
    iq: numero('iq'),
    coberto: numero('coberto'),
    travado: numero('travado'),
    descoberto: numero('descoberto'),
    titulares: numero('titulares'),
    lancadores: numero('lancadores'),
  };
};

const opcaoDaLinha = (linha: unknown[], colunas: IndicesColunas): OpcaoImportada | null => {
  const ticker = textoDaCelula(linha[colunas.ticker]).toUpperCase();
  const serie = interpretarTicker(ticker);
  const divisor = colunas.centavos ? 100 : 1;
  const strike = dividirSe(numeroDaCelula(linha[colunas.strike]), divisor);
  if (!serie || strike === null) return null;
  const distancia = colunas.centavos ? fracaoDaDistanciaCentavos(celula(linha, colunas.dist)) : fracaoDoPercentual(numeroDaCelula(celula(linha, colunas.dist)));
  return {
    distancia,
    vencimento: dataDaCelula(celula(linha, colunas.vencimento)),
    diasVencimento: numeroDaCelula(celula(linha, colunas.diasVencimento)),
    premioPercentual: fracaoDoPercentual(dividirSe(numeroDaCelula(celula(linha, colunas.premioPercentual)), divisor)),
    diasAtras: numeroDaCelula(celula(linha, colunas.diasAtras)),
    volumeTotal: numeroDaCelula(celula(linha, colunas.volumeTotal)),
    ticker,
    tipo: serie.tipo,
    mes: serie.mes,
    strike,
    situacao: situacaoDaCelula(celula(linha, colunas.situacao)),
    premio: dividirSe(numeroDaCelula(celula(linha, colunas.premio)), divisor),
    volImplicita: fracaoDoPercentual(dividirSe(numeroDaCelula(celula(linha, colunas.vol)), divisor)),
    negocios: numeroDaCelula(celula(linha, colunas.negocios)),
    precoAcao: precoAcaoPelaDistancia(strike, distancia),
    dataUltimoNegocio: dataDaCelula(celula(linha, colunas.data)),
    ...camposExtras(linha, colunas),
  };
};

// Linha de cabeçalho e formato da planilha: a primeira linha que traz a coluna de ticker de algum formato
const acharCabecalho = (linhas: unknown[][]): { inicio: number; layout: LayoutPlanilha } | null => {
  for (const [inicio, linha] of linhas.entries()) {
    const nomes = linha.map((c) => normalizarCabecalho(textoDaCelula(c)));
    const layout = LAYOUTS_PLANILHA.find((formato) => nomes.includes(formato.ticker));
    if (layout) return { inicio, layout };
  }
  return null;
};

// Lê as linhas de uma planilha (com ou sem linhas de título antes do cabeçalho) e devolve as opções reconhecidas.
// Linhas em branco não contam como ignoradas; linhas sem série válida ou strike contam.
const lerOpcoesPlanilha = (linhas: unknown[][]): ResultadoImportacao => {
  const achado = acharCabecalho(linhas);
  if (!achado) throw new Error('Não encontrei a coluna Ticker ou Opção na planilha.');
  const { inicio, layout } = achado;
  const colunas = acharColunas(linhas[inicio].map((c) => normalizarCabecalho(textoDaCelula(c))), layout);

  const opcoes: OpcaoImportada[] = [];
  let ignoradas = 0;
  for (const linha of linhas.slice(inicio + 1)) {
    if (linha.every((c) => textoDaCelula(c) === '')) continue;
    const opcao = opcaoDaLinha(linha, colunas);
    if (opcao) opcoes.push(opcao);
    else ignoradas++;
  }
  return { opcoes, ignoradas };
};

// Opção importada para o tipo, strike e vencimento escolhidos na simulação. Strike é comparado com tolerância de centavos.
const acharOpcao = (
  opcoes: OpcaoImportada[],
  alvo: Pick<SimulatorState, 'tipo' | 'strike' | 'venc'>,
): OpcaoImportada | null =>
  opcoes.find(
    (opcao) =>
      opcao.tipo === alvo.tipo &&
      Math.abs(opcao.strike - alvo.strike) < 0.005 &&
      mesDoVencimento(opcao.mes) === alvo.venc,
  ) ?? null;

// Campos da simulação preenchidos a partir de uma opção importada. A quantidade continua com o usuário.
const estadoDaOpcao = (opcao: OpcaoImportada): Partial<SimulatorState> => {
  const venc = mesDoVencimento(opcao.mes);
  return {
    tipo: opcao.tipo,
    strike: opcao.strike,
    ...(venc ? { venc } : {}),
    ...(opcao.precoAcao !== null ? { cotacao: formatNumber(opcao.precoAcao, 2) } : {}),
    ...(opcao.premio !== null ? { entrada: formatNumber(opcao.premio, 2) } : {}),
    vol: opcao.volImplicita !== null ? formatNumber(opcao.volImplicita * 100, 2) : '',
  };
};

// Resumo do que foi trazido da planilha, com a data do último negócio: o prêmio pode ser antigo
const mensagemDaOpcao = (opcao: OpcaoImportada): string => {
  const partes = [opcao.ticker + ':'];
  if (opcao.premio !== null) {
    partes.push('prêmio ' + formatBRL(opcao.premio) + (opcao.dataUltimoNegocio ? ' (último negócio em ' + opcao.dataUltimoNegocio + ')' : '') + ',');
  }
  if (opcao.volImplicita !== null) partes.push('volatilidade ' + formatNumber(opcao.volImplicita * 100, 2) + '%.');
  return partes.join(' ');
};

// Chave do navegador (sessionStorage) em que a planilha importada fica, lida pelo Simulador e por Operações
const CHAVE_OPCOES_IMPORTADAS = 'simulador-opcoes-v1';

// Campos que a planilha trouxe (sem os vazios), para não apagar o que outra planilha já preencheu
const camposPreenchidos = (opcao: OpcaoImportada): Partial<OpcaoImportada> =>
  Object.fromEntries(Object.entries(opcao).filter(([, valor]) => valor !== null && valor !== undefined)) as Partial<OpcaoImportada>;

// Junta uma nova importação à lista salva pelo ticker: o ticker já existente é atualizado no lugar, sem duplicar, e os
// campos que a planilha nova não traz continuam. Assim o formato Opções.Net e o da B3 se completam para o mesmo ticker.
const mesclarOpcoes = (atuais: OpcaoImportada[], novas: OpcaoImportada[]): OpcaoImportada[] => {
  const porTicker = new Map(atuais.map((opcao) => [opcao.ticker, opcao]));
  for (const nova of novas) {
    const antiga = porTicker.get(nova.ticker);
    porTicker.set(nova.ticker, antiga ? { ...antiga, ...camposPreenchidos(nova) } : nova);
  }
  return [...porTicker.values()];
};

export {
  CHAVE_OPCOES_IMPORTADAS, interpretarTicker, lerOpcoesPlanilha, mesclarOpcoes, mesDoVencimento, acharOpcao, estadoDaOpcao, mensagemDaOpcao,
};
export type { OpcaoImportada, ResultadoImportacao, Situacao };
