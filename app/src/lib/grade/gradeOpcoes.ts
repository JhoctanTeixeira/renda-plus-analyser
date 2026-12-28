import { diasUteisAte } from '../datas/diasUteis';
import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import type { PosicaoDaSerie, SerieCadeia } from '../mercado/opcoesCadeia';

export type Posicao = 'ITM' | 'ATM' | 'OTM';
export type TipoFiltro = 'todas' | 'CALL' | 'PUT';

// Linha da grade: campos da cadeia e das análises da brapi, mais os calculados pelo app
export type LinhaDaGrade = {
  ticker: string;
  vencimento: string;
  diasUteis: number;
  tipo: 'CALL' | 'PUT';
  estilo: 'A' | 'E';
  strike: number;
  posicao: Posicao;
  distancia: number;
  ultimo: number | null;
  dataHora: string | null;
  negocios: number | null;
  volumeFinanceiro: number | null;
  volatilidade: number | null;
  delta: number | null;
  gama: number | null;
  vega: number | null;
  tetaAno: number | null;
  coberto: number | null;
  descoberto: number | null;
  travado: number | null;
};

export type FiltroEstilo = 'todos' | 'A' | 'E';
export type FiltroPosicao = 'todas' | Posicao;

export type FiltroDaGrade = {
  tipo: TipoFiltro;
  strikeMin: number | null;
  strikeMax: number | null;
  estilo: FiltroEstilo;
  posicao: FiltroPosicao;
};

// Opção a menos de 2% do strike da cotação é ATM; abaixo disso, ITM ou OTM conforme o tipo
const LIMITE_ATM = 0.02;

// Faixa inicial de strikes: R$ 2,00 abaixo e acima do preço atual, dentro dos strikes do vencimento
const JANELA_INICIAL_DOS_STRIKES = 2;

// Faixa inicial centrada no preço atual. Se o preço estiver fora dos strikes, vale a faixa inteira
const faixaInicialDosStrikes = (S: number, [minimo, maximo]: [number, number]): [number, number] => {
  if (S <= 0) return [minimo, maximo];
  const inferior = Math.max(minimo, Math.floor((S - JANELA_INICIAL_DOS_STRIKES) * 100) / 100);
  const superior = Math.min(maximo, Math.ceil((S + JANELA_INICIAL_DOS_STRIKES) * 100) / 100);
  return inferior <= superior ? [inferior, superior] : [minimo, maximo];
};

const posicaoDaOpcao = (lado: 'call' | 'put', S: number, strike: number): Posicao => {
  if (Math.abs(strike / S - 1) < LIMITE_ATM) return 'ATM';
  const itm = lado === 'call' ? strike < S : strike > S;
  return itm ? 'ITM' : 'OTM';
};

// Data AAAA-MM-DD para dd/mm/aaaa, formato usado pelos dias úteis do app
const paraVencimentoBr = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

// Junta a cadeia (negociação) com as análises (volatilidade e gregas) pelo ticker
const linhasDaGrade = (cadeia: SerieCadeia[], analises: AnaliseDaSerie[], S: number, posicoes: PosicaoDaSerie[] = []): LinhaDaGrade[] => {
  const analisePorTicker = new Map(analises.map((a) => [a.simbolo, a]));
  const posicaoPorTicker = new Map(posicoes.map((p) => [p.simbolo, p]));
  return cadeia.map((s) => {
    const analise = analisePorTicker.get(s.simbolo);
    const posicao = posicaoPorTicker.get(s.simbolo);
    const vencimento = paraVencimentoBr(s.vencimento);
    return {
      ticker: s.simbolo,
      vencimento,
      diasUteis: diasUteisAte(vencimento),
      tipo: s.lado === 'call' ? 'CALL' : 'PUT',
      estilo: s.estilo,
      strike: s.strike,
      posicao: posicaoDaOpcao(s.lado, S, s.strike),
      distancia: s.strike / S - 1,
      ultimo: s.ultimo,
      dataHora: s.dataHora,
      negocios: s.negocios,
      volumeFinanceiro: s.volumeFinanceiro,
      volatilidade: analise?.volatilidadeImplicita ?? null,
      delta: analise?.delta ?? null,
      gama: analise?.gama ?? null,
      vega: analise?.vega ?? null,
      tetaAno: analise?.tetaAno ?? null,
      coberto: posicao?.coberto ?? null,
      descoberto: posicao?.descoberto ?? null,
      travado: posicao?.travado ?? null,
    };
  });
};

const filtrarGrade = (linhas: LinhaDaGrade[], filtro: FiltroDaGrade): LinhaDaGrade[] =>
  linhas.filter(
    (l) =>
      (filtro.tipo === 'todas' || l.tipo === filtro.tipo) &&
      (filtro.strikeMin === null || l.strike >= filtro.strikeMin) &&
      (filtro.strikeMax === null || l.strike <= filtro.strikeMax) &&
      (filtro.estilo === 'todos' || l.estilo === filtro.estilo) &&
      (filtro.posicao === 'todas' || l.posicao === filtro.posicao),
  );

export type ColunaDaGrade = keyof LinhaDaGrade;
export type DirecaoDaOrdem = 1 | -1;

// Ordena pela coluna; vazios vão para o fim, nos dois sentidos
const ordenarGrade = (linhas: LinhaDaGrade[], coluna: ColunaDaGrade, direcao: DirecaoDaOrdem): LinhaDaGrade[] =>
  [...linhas].sort((a, b) => {
    const x = a[coluna] as number | string | null;
    const y = b[coluna] as number | string | null;
    if (x === null && y === null) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    return (x > y ? 1 : x < y ? -1 : 0) * direcao;
  });

export { posicaoDaOpcao, linhasDaGrade, filtrarGrade, ordenarGrade, faixaInicialDosStrikes };
