import { parseBR } from '../formatacao/numbers';
import { curvasDaCesta, paramsDaCesta, pernaDaOpcao, type PontoDaCurva } from './cesta';
import type { OpcaoImportada } from '../planilha/planilhaOpcoes';
import type { ParamsPerna, PricingParams, SavedLeg } from './simulator';

// Trava de baixa de PUT (bull put spread): venda de uma PUT protegida pela compra de outra PUT de strike menor, no mesmo vencimento

export type PernaTrava = {
  strike: number;
  premio: number;
  quantidade: number;
};

export type ResultadoTrava = {
  creditoLiquido: number;
  largura: number;
  perdaMaxima: number;
  breakeven: number;
};

// Mesmo vencimento: o strike da compra precisa ser menor que o da venda, e o crédito líquido, positivo
const travaValida = (venda: PernaTrava, compra: PernaTrava): boolean => {
  const creditoLiquido = venda.premio - compra.premio;
  return compra.strike < venda.strike && creditoLiquido > 0 && Number.isInteger(venda.quantidade) && venda.quantidade > 0 && venda.quantidade === compra.quantidade;
};

// Números da trava, ou null quando as pernas não formam uma trava válida
export const calcularTrava = (venda: PernaTrava, compra: PernaTrava): ResultadoTrava | null => {
  if (!travaValida(venda, compra)) return null;
  const creditoLiquido = venda.premio - compra.premio;
  const largura = venda.strike - compra.strike;
  return {
    creditoLiquido,
    largura,
    perdaMaxima: (largura - creditoLiquido) * venda.quantidade,
    breakeven: venda.strike - creditoLiquido,
  };
};

// Exemplo inicial: PUT vendida no strike 37,48 e PUT comprada no strike 35,00, no mesmo vencimento (valores ilustrativos)
export const PERNAS_TRAVA_PADRAO: SavedLeg[] = [
  { cv: 'venda', qtd: '1000', tipo: 'put', venc: '19/02/2027', strike: '37,48', entrada: '0,88', vol: '' },
  { cv: 'compra', qtd: '1000', tipo: 'put', venc: '19/02/2027', strike: '35,00', entrada: '0,25', vol: '' },
];

// Campos de uma perna da trava, lidos como número
export const pernaTravaDe = (perna: SavedLeg): PernaTrava => ({
  strike: parseBR(perna.strike),
  premio: parseBR(perna.entrada),
  quantidade: parseBR(perna.qtd),
});

// Parâmetros das duas pernas, na ordem [venda, compra]; a trava sempre tem as duas
export const paramsDaTrava = (pernas: SavedLeg[], p: Pick<PricingParams, 'S' | 'r'>, opcoes: OpcaoImportada[]): [ParamsPerna, ParamsPerna] => {
  const [venda, compra] = paramsDaCesta(pernas, p, opcoes);
  return [venda, compra];
};

// Curvas da trava: cada perna à parte e a soma, hoje e no vencimento, de 60% a 140% do preço da ação
export type CurvasDaTrava = { vendaHoje: PontoDaCurva[]; compraHoje: PontoDaCurva[]; totalHoje: PontoDaCurva[]; totalVencimento: PontoDaCurva[] };

export const curvasDaTrava = (params: [ParamsPerna, ParamsPerna], precoAtual: number, passos = 80): CurvasDaTrava => {
  const [venda, compra] = params;
  const curvaVenda = curvasDaCesta([venda], precoAtual, passos);
  const curvaCompra = curvasDaCesta([compra], precoAtual, passos);
  const total = curvasDaCesta(params, precoAtual, passos);
  return { vendaHoje: curvaVenda.hoje, compraHoje: curvaCompra.hoje, totalHoje: total.hoje, totalVencimento: total.vencimento };
};

// Perna vazia no formato da trava, usada como ponto de partida para preencher com uma opção importada
const PERNA_VAZIA_VENDA: SavedLeg = { cv: 'venda', qtd: '1000', tipo: 'put', venc: '', strike: '', entrada: '', vol: '' };
const PERNA_VAZIA_COMPRA: SavedLeg = { ...PERNA_VAZIA_VENDA, cv: 'compra' };

// Escolhe um vencimento com ao menos duas PUTs com prêmio (o mais próximo), a venda na PUT com strike mais alto abaixo da cotação
// e a compra no strike imediatamente abaixo, com prêmio menor que o da venda (trava de baixa com crédito).
// Devolve null se as opções importadas não formam uma trava.
export const sugerirTrava = (opcoes: OpcaoImportada[], cotacao: number): SavedLeg[] | null => {
  const putsComPremio = opcoes.filter((o) => o.tipo === 'put' && o.premio != null && o.premio > 0);
  const porVencimento = new Map<string, OpcaoImportada[]>();
  for (const opcao of putsComPremio) {
    const chave = opcao.vencimento ?? String(opcao.mes);
    porVencimento.set(chave, [...(porVencimento.get(chave) ?? []), opcao]);
  }
  const grupos = [...porVencimento.values()].filter((grupo) => grupo.length >= 2);
  const dias = (grupo: OpcaoImportada[]) => grupo[0].diasVencimento ?? Number.POSITIVE_INFINITY;
  const grupo = grupos.sort((a, b) => dias(a) - dias(b))[0];
  if (!grupo) return null;
  const venda = grupo.filter((o) => o.strike <= cotacao).sort((a, b) => b.strike - a.strike)[0];
  if (!venda) return null;
  const compra = grupo.filter((o) => o.strike < venda.strike && (o.premio ?? 0) < (venda.premio ?? 0)).sort((a, b) => b.strike - a.strike)[0];
  if (!compra) return null;
  return [pernaDaOpcao(PERNA_VAZIA_VENDA, venda), pernaDaOpcao(PERNA_VAZIA_COMPRA, compra)];
};
