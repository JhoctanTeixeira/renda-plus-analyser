import { diasUteisAte } from '../datas/diasUteis';

// Vencimentos da plataforma; os dias úteis até cada um são contados a partir de hoje (diasUteis.ts)
const EXPIRATIONS: string[] = [
  '11/12/2026',
  '18/12/2026',
  '23/12/2026',
  '30/12/2026',
  '08/01/2027',
  '15/01/2027',
  '22/01/2027',
  '19/02/2027',
  '19/03/2027',
  '16/04/2027',
  '21/05/2027',
  '18/06/2027',
  '16/07/2027',
  '20/08/2027',
  '17/09/2027',
  '15/10/2027',
  '19/11/2027',
];

// Dias úteis de hoje até o vencimento; zero para vencimento fora da lista
const diasDoVencimento = (venc: string): number => (EXPIRATIONS.includes(venc) ? diasUteisAte(venc) : 0);

// Vencimentos no formato dos seletores: "dd/mm/aaaa · N d.u."
const opcoesVencimento = (): { valor: string; label: string }[] =>
  EXPIRATIONS.map((d) => ({ valor: d, label: `${d} · ${diasDoVencimento(d)} dias úteis` }));

// Vencimentos da brapi (AAAA-MM-DD) no formato dos seletores: "dd/mm/aaaa · N dias úteis"
const opcoesDeVencimentoBrapi = (datasIso: string[]): { valor: string; label: string }[] =>
  [...datasIso].sort().map((iso) => {
    const venc = `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
    return { valor: venc, label: `${venc} · ${diasUteisAte(venc)} dias úteis` };
  });

export { EXPIRATIONS, diasDoVencimento, opcoesVencimento, opcoesDeVencimentoBrapi };
