import { parseBR } from '../formatacao/numbers';
import type { AnaliseDaSerie } from '../mercado/opcoesAnalytics';
import type { SavedLeg } from './simulator';

// Vencimento dd/mm/aaaa (formato dos seletores) para AAAA-MM-DD (formato da brapi)
const paraDataIso = (venc: string): string => `${venc.slice(6, 10)}-${venc.slice(3, 5)}-${venc.slice(0, 2)}`;

// Série da brapi da perna: mesmo tipo, vencimento e strike
const serieDaBrapi = (g: SavedLeg, analises: AnaliseDaSerie[]): AnaliseDaSerie | null => {
  const strike = parseBR(String(g.strike));
  const dataIso = paraDataIso(g.venc);
  return analises.find((a) => a.lado === g.tipo && a.vencimento === dataIso && a.strike !== null && Math.abs(a.strike - strike) < 0.005) ?? null;
};

// Volatilidade implícita da brapi para a série da perna. Null quando a brapi não calcula
const volDaBrapi = (g: SavedLeg, analises: AnaliseDaSerie[]): number | null => serieDaBrapi(g, analises)?.volatilidadeImplicita ?? null;

// Ticker da brapi da série da perna (ex.: PETRN413)
const simboloDaBrapi = (g: SavedLeg, analises: AnaliseDaSerie[]): string | null => serieDaBrapi(g, analises)?.simbolo ?? null;

// Chave da série (tipo e vencimento), para ligar cada linha da cesta à lista de strikes da brapi
const chaveDaSerie = (tipo: 'put' | 'call', venc: string): string => `${tipo}|${paraDataIso(venc)}`;

export { paraDataIso, volDaBrapi, simboloDaBrapi, chaveDaSerie };
