import { bs, type Tipo } from './blackScholes';
import { formatNumber, parseBR } from './numbers';
import { EXPIRATIONS, type SimulatorState } from './simulator';

// Opção lida de uma planilha de cotações da B3, já convertida para números
type OpcaoImportada = {
  ticker: string;
  tipo: Tipo;
  mes: number;
  strike: number;
  premio: number | null;
  volImplicita: number | null;
  delta: number | null;
  negocios: number | null;
  precoAcao: number | null;
};

type ResultadoImportacao = { opcoes: OpcaoImportada[]; ignoradas: number };

type LinhaImportada = { opcao: OpcaoImportada; deltaModelo: number | null };

// Quinta letra do código: A a L são calls e M a X são puts, de janeiro (A ou M) a dezembro (L ou X)
const LETRAS_DE_SERIE = 'ABCDEFGHIJKLMNOPQRSTUVWX';

const COLUNAS_OBRIGATORIAS = ['ticker', 'strike'] as const;

type IndicesColunas = {
  ticker: number;
  strike: number;
  premio: number;
  vol: number;
  dist: number;
  delta: number;
  negocios: number;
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
  const datas = EXPIRATIONS.map(([data]) => data).filter((data) => Number(data.slice(3, 5)) === mes);
  if (datas.length === 0) return null;
  const terceiraSexta = datas.find((data) => {
    const dia = Number(data.slice(0, 2));
    return dia >= 15 && dia <= 21;
  });
  return terceiraSexta ?? datas[0];
};

// Acha as colunas pelo nome do cabeçalho, sem depender da posição; colunas opcionais ausentes valem -1
const acharColunas = (cabecalho: string[]): IndicesColunas => {
  const indice = (nome: string) => cabecalho.indexOf(nome);
  const colunas: IndicesColunas = {
    ticker: indice('ticker'),
    strike: indice('strike'),
    premio: indice('ultimo'),
    vol: indice('vol. impl. (%)'),
    dist: indice('dist. (%) do strike'),
    delta: indice('delta'),
    negocios: indice('num. de neg.'),
  };
  const faltando = COLUNAS_OBRIGATORIAS.filter((nome) => colunas[nome] < 0);
  if (faltando.length > 0) {
    throw new Error('Não encontrei a coluna ' + faltando.map((nome) => (nome === 'ticker' ? 'Ticker' : 'Strike')).join(' e ') + ' na planilha.');
  }
  return colunas;
};

const celula = (linha: unknown[], indice: number): unknown => (indice < 0 ? null : linha[indice]);

const opcaoDaLinha = (linha: unknown[], colunas: IndicesColunas): OpcaoImportada | null => {
  const ticker = textoDaCelula(linha[colunas.ticker]).toUpperCase();
  const serie = interpretarTicker(ticker);
  const strike = numeroDaCelula(linha[colunas.strike]);
  if (!serie || strike === null) return null;
  const distancia = fracaoDoPercentual(numeroDaCelula(celula(linha, colunas.dist)));
  return {
    ticker,
    tipo: serie.tipo,
    mes: serie.mes,
    strike,
    premio: numeroDaCelula(celula(linha, colunas.premio)),
    volImplicita: fracaoDoPercentual(numeroDaCelula(celula(linha, colunas.vol))),
    delta: numeroDaCelula(celula(linha, colunas.delta)),
    negocios: numeroDaCelula(celula(linha, colunas.negocios)),
    precoAcao: precoAcaoPelaDistancia(strike, distancia),
  };
};

// Lê as linhas de uma planilha (com ou sem linhas de título antes do cabeçalho) e devolve as opções reconhecidas.
// Linhas em branco não contam como ignoradas; linhas sem série válida ou strike contam.
const lerOpcoesPlanilha = (linhas: unknown[][]): ResultadoImportacao => {
  const inicio = linhas.findIndex((linha) => linha.some((c) => normalizarCabecalho(textoDaCelula(c)) === 'ticker'));
  if (inicio < 0) throw new Error('Não encontrei a coluna Ticker na planilha.');
  const colunas = acharColunas(linhas[inicio].map((c) => normalizarCabecalho(textoDaCelula(c))));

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

// Delta pelo modelo com a volatilidade da planilha, para comparar com o Delta da própria planilha.
// Sem juros informado (null), não calcula: juros zero daria uma comparação enganosa.
const deltaDoModelo = (opcao: OpcaoImportada, juros: number | null): number | null => {
  const venc = mesDoVencimento(opcao.mes);
  const dias = EXPIRATIONS.find(([data]) => data === venc)?.[1];
  if (juros === null || !venc || dias === undefined || opcao.precoAcao === null || opcao.volImplicita === null) return null;
  return bs(opcao.tipo, opcao.precoAcao, opcao.strike, dias / 252, opcao.volImplicita, juros).delta;
};

const linhasImportadas = (opcoes: OpcaoImportada[], juros: number | null): LinhaImportada[] =>
  opcoes.map((opcao) => ({ opcao, deltaModelo: deltaDoModelo(opcao, juros) }));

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

export {
  interpretarTicker, lerOpcoesPlanilha, mesDoVencimento, deltaDoModelo, linhasImportadas, estadoDaOpcao,
};
export type { OpcaoImportada, ResultadoImportacao, LinhaImportada };
