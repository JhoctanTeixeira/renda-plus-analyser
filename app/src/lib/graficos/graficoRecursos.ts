import { COR_SERIES } from '../constants';
import { formatNumber } from '../formatacao/numbers';
import { faixaEsperada } from './faixaEsperada';

type Nivel = { preco: number; label: string; cor: string; estilo: 'solid' | 'dashed'; titulo?: string };
type MarcadorOperacao = { time: number; texto: string };
type OperacaoMarcada = { data: string; ativo: string; strike: string; tipo: string };

// Título exibido na linha: o nome do nível com o código da opção na frente (sem código, só o nome)
const tituloComTicker = (nome: string, ticker: string): string => (ticker ? `${ticker} · ${nome}` : nome);

// Código da opção com o prêmio ao lado, quando há os dois (ex.: "PETRN389 (R$ 1,20)"); sem código, vazio
const rotuloDaOpcao = (codigo: string, premio: string): string => (codigo && premio ? `${codigo} (R$ ${premio})` : codigo);

// Rótulo do marcador do vencimento: o código da opção, quando há (o texto longo "Vencimento" era cortado na borda do gráfico); sem código, "Vencimento"
const rotuloDoVencimento = (ticker: string): string => (ticker ? ticker : 'Vencimento');

// Níveis de uma PUT vendida: o strike e o ponto de equilíbrio (strike menos o prêmio), nas cores escolhidas
const niveisDaOpcao = (
  strike: number,
  premio: number,
  ticker = '',
  cores: { strike: string; equilibrio: string } = { strike: COR_SERIES[3], equilibrio: COR_SERIES[4] },
): Nivel[] => {
  if (!(strike > 0)) return [];
  const niveis: Nivel[] = [{ preco: strike, label: 'Strike', titulo: tituloComTicker('Strike', ticker), cor: cores.strike, estilo: 'solid' }];
  const equilibrio = strike - premio;
  if (premio > 0 && equilibrio > 0)
    niveis.push({ preco: equilibrio, label: 'Equilíbrio', titulo: tituloComTicker('Equilíbrio', ticker), cor: cores.equilibrio, estilo: 'dashed' });
  return niveis;
};

// Strike da PUT comprada da trava (proteção): uma linha sólida na cor própria; vazia sem strike
const niveisDaCompra = (strike: number, ticker = '', cor: string = COR_SERIES[8]): Nivel[] =>
  strike > 0 ? [{ preco: strike, label: 'Strike da trava', titulo: tituloComTicker('Strike da trava', ticker), cor, estilo: 'solid' }] : [];

// Faixa de preço provável até o vencimento, como duas linhas (superior e inferior); vazia sem preço ou sem dias
const niveisDaFaixa = (preco: number, vol: number, diasUteis: number): Nivel[] => {
  if (!(preco > 0) || !(vol > 0) || !(diasUteis > 0)) return [];
  const { superior, inferior } = faixaEsperada(preco, vol, diasUteis);
  return [
    { preco: superior, label: 'Faixa até vencimento', cor: COR_SERIES[5], estilo: 'dashed' },
    { preco: inferior, label: 'Faixa até vencimento', cor: COR_SERIES[5], estilo: 'dashed' },
  ];
};

// Mínima e máxima dos últimos 52 semanas, como duas linhas (a camada começa desligada)
const niveisDaFaixa52Semanas = (minima: number | null, maxima: number | null): Nivel[] => {
  const niveis: Nivel[] = [];
  if (minima !== null && minima > 0) niveis.push({ preco: minima, label: 'Mínima 52 semanas', cor: COR_SERIES[6], estilo: 'dashed' });
  if (maxima !== null && maxima > 0) niveis.push({ preco: maxima, label: 'Máxima 52 semanas', cor: COR_SERIES[6], estilo: 'dashed' });
  return niveis;
};

// Data (AAAA-MM-DD, em UTC) de um instante em segundos
const dataISO = (time: number) => new Date(time * 1000).toISOString().slice(0, 10);

// Marca no gráfico as operações da mesma empresa do ticker (códigos de opção começam com as 4 letras da ação)
const marcadoresDeOperacoes = (operacoes: OperacaoMarcada[], candles: { time: number }[], ticker: string): MarcadorOperacao[] => {
  const base = ticker.trim().toUpperCase().slice(0, 4);
  if (base.length < 4) return [];
  const diasDoGrafico = new Map<string, number>();
  for (const c of candles) diasDoGrafico.set(dataISO(c.time), c.time);
  // Uma marcação por operação: operações do mesmo dia são empilhadas, uma legenda abaixo da outra
  const marcacoes: MarcadorOperacao[] = [];
  for (const op of operacoes) {
    if (op.ativo.trim().toUpperCase().slice(0, 4) !== base) continue;
    const time = diasDoGrafico.get(op.data);
    if (time === undefined) continue;
    const strike = Number(op.strike.replace(',', '.'));
    if (!Number.isFinite(strike)) continue;
    marcacoes.push({ time, texto: `${op.tipo} ${formatNumber(strike, 2)}` });
  }
  return marcacoes.sort((a, b) => a.time - b.time);
};

// Data no formato brasileiro, usada nas marcações do eixo e no rótulo do cursor
const dataDoGrafico = (time: number | string | { year: number; month: number; day: number }) => {
  if (typeof time === 'string') return time;
  if (typeof time === 'number') {
    return new Date(time * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' });
  }
  return `${String(time.day).padStart(2, '0')}/${String(time.month).padStart(2, '0')}/${String(time.year).slice(-2)}`;
};

// Data e hora de Brasília, para os candles intradiários (o eixo mostra a data junto da hora)
const dataEHoraDoGrafico = (time: number | string | { year: number; month: number; day: number }) => {
  if (typeof time !== 'number') return dataDoGrafico(time);
  const data = new Date(time * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
  const hora = new Date(time * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  return `${data} ${hora}`;
};

// Rótulo do eixo do tempo; no dia do vencimento, o código da opção vem antes da data (sem código, só a data)
type TempoDoEixo = number | string | { year: number; month: number; day: number };
const rotuloDoEixo = (time: TempoDoEixo, intradiario: boolean, vencimento: { time: number; ticker: string } | null): string => {
  const data = intradiario ? dataEHoraDoGrafico(time) : dataDoGrafico(time);
  return vencimento?.ticker && time === vencimento.time ? `${vencimento.ticker} ${data}` : data;
};

// Em tela cheia, o eixo de preço mostra o rótulo do strike e do equilíbrio; os da faixa esperada ficam ocultos para não poluir a escala
const ROTULOS_EM_TELA_CHEIA = ['Strike', 'Equilíbrio', 'Strike da trava'];
const rotuloNoEixoVisivel = (nivel: Nivel, telaCheia: boolean): boolean => !telaCheia || ROTULOS_EM_TELA_CHEIA.includes(nivel.label);

export {
  niveisDaOpcao,
  niveisDaCompra,
  niveisDaFaixa,
  niveisDaFaixa52Semanas,
  marcadoresDeOperacoes,
  dataDoGrafico,
  dataEHoraDoGrafico,
  rotuloDoEixo,
  rotuloDaOpcao,
  rotuloDoVencimento,
  rotuloNoEixoVisivel,
};
export type { Nivel, MarcadorOperacao, OperacaoMarcada };
