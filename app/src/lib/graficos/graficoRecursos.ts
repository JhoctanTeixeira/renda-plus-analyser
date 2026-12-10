import { COR_SERIES } from '../constants';
import { formatNumber } from '../formatacao/numbers';

type Nivel = { preco: number; label: string; cor: string; estilo: 'solid' | 'dashed' };
type MarcadorOperacao = { time: number; texto: string };
type OperacaoMarcada = { data: string; ativo: string; strike: string; tipo: string };

// Níveis de uma PUT vendida: o strike e o ponto de equilíbrio (strike menos o prêmio)
const niveisDaOpcao = (strike: number, premio: number): Nivel[] => {
  if (!(strike > 0)) return [];
  const niveis: Nivel[] = [{ preco: strike, label: 'Strike', cor: COR_SERIES[3], estilo: 'solid' }];
  const equilibrio = strike - premio;
  if (premio > 0 && equilibrio > 0) niveis.push({ preco: equilibrio, label: 'Equilíbrio', cor: COR_SERIES[4], estilo: 'dashed' });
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
  const textosPorDia = new Map<number, string[]>();
  for (const op of operacoes) {
    if (op.ativo.trim().toUpperCase().slice(0, 4) !== base) continue;
    const time = diasDoGrafico.get(op.data);
    if (time === undefined) continue;
    const strike = Number(op.strike.replace(',', '.'));
    if (!Number.isFinite(strike)) continue;
    textosPorDia.set(time, [...(textosPorDia.get(time) ?? []), `${op.tipo} ${formatNumber(strike, 2)}`]);
  }
  return [...textosPorDia.entries()].sort((a, b) => a[0] - b[0]).map(([time, textos]) => ({ time, texto: textos.join(' · ') }));
};

// Data no formato brasileiro, usada nas marcações do eixo e no rótulo do cursor
const dataDoGrafico = (time: number | string | { year: number; month: number; day: number }) => {
  if (typeof time === 'string') return time;
  if (typeof time === 'number') {
    return new Date(time * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' });
  }
  return `${String(time.day).padStart(2, '0')}/${String(time.month).padStart(2, '0')}/${String(time.year).slice(-2)}`;
};

export { niveisDaOpcao, marcadoresDeOperacoes, dataDoGrafico };
export type { Nivel, MarcadorOperacao, OperacaoMarcada };
