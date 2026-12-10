import { createHttpClient } from '../http';

// Selic meta (série 432 do SGS, Banco Central): taxa vigente, em % ao ano, e o dia em que ela entrou em vigor
type SelicMeta = { taxa: number; desde: string };

type RegistroSgs = { data: string; valor: string };

// Janela de um ano até hoje: os ajustes da Selic saem a cada um ou dois meses, então o último cabe nela
const DIAS_CONSULTADOS = 365;

const bcb = createHttpClient({ baseURL: 'https://api.bcb.gov.br' });

// Data no formato dd/mm/aaaa do SGS
const formatarDataSgs = (data: Date): string =>
  `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}`;

// Data no formato dd/mm/aaaa do SGS, à meia-noite local
const dataDoSgs = (texto: string): Date => {
  const [dia, mes, ano] = texto.split('/').map(Number);
  return new Date(ano, mes - 1, dia);
};

// Taxa vigente hoje e o primeiro dia em que ela passou a valer (o último ajuste, sem contar datas futuras)
const interpretarSelic = (resposta: RegistroSgs[], hoje: Date = new Date()): SelicMeta | null => {
  const vigentes = resposta
    .map((r) => ({ data: r.data, taxa: Number(r.valor), quando: dataDoSgs(r.data) }))
    .filter((r) => Number.isFinite(r.taxa) && r.quando.getTime() <= hoje.getTime())
    .sort((a, b) => a.quando.getTime() - b.quando.getTime());
  const atual = vigentes.at(-1);
  if (!atual) return null;
  let inicio = atual;
  for (let i = vigentes.length - 2; i >= 0 && vigentes[i].taxa === atual.taxa; i--) inicio = vigentes[i];
  return { taxa: atual.taxa, desde: inicio.data };
};

const fetchSelic = async (signal?: AbortSignal): Promise<SelicMeta | null> => {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - DIAS_CONSULTADOS);
  const resposta = await bcb.get<RegistroSgs[]>('/dados/serie/bcdata.sgs.432/dados', {
    params: { formato: 'json', dataInicial: formatarDataSgs(inicio), dataFinal: formatarDataSgs(hoje) },
    signal,
  });
  return interpretarSelic(resposta, hoje);
};

export { fetchSelic, formatarDataSgs, interpretarSelic };
export type { SelicMeta };
