import { impliedVolatility } from './blackScholes';
import { position } from './position';
import type { OpcaoImportada } from './planilhaOpcoes';
import { positionParams, type PricingParams } from './simulator';

// Uma linha da cotação no formato da corretora: preço simulado, último negócio e gregas por opção
type LinhaCotacao = {
  codigo: string;
  precoSimulado: number;
  premioUltimo: number | null;
  volUltimo: number | null;
  dataUltimo: string | null;
  volUsada: number;
  delta: number;
  gama: number;
  tetaDia: number;
  tetaPct: number;
  vega: number;
};

// Totais da posição: preço total e gregas multiplicados pela quantidade
type TotaisCotacao = {
  totalSimulado: number;
  pl: number;
  delta: number;
  gama: number;
  tetaDia: number;
  vega: number;
};

type CotacaoOpcao = { linha: LinhaCotacao; totais: TotaisCotacao };

// Preço de negociação da B3 tem tick de R$ 0,01: o preço simulado é mostrado arredondado para centavos
const arredondarCentavos = (valor: number): number => Math.round(valor * 100) / 100;

// Cotação de uma opção com os parâmetros da simulação. Gregas seguem o lado escolhido (venda inverte o sinal) e Vega é por 1,00 de volatilidade, como na corretora.
const cotacaoDaOpcao = (p: PricingParams, opcao: OpcaoImportada | null): CotacaoOpcao => {
  const porOpcao = position({ ...positionParams(p), qtd: 1 }, p.S, p.vol, p.diasAte);
  const precoSimulado = arredondarCentavos(porOpcao.preco);
  const premioUltimo = opcao?.premio ?? null;
  const volUltimo = premioUltimo !== null ? impliedVolatility(p.tipo, p.S, p.K, p.diasAte / 252, p.r, premioUltimo) : null;
  const vega = porOpcao.vega * 100;
  return {
    linha: {
      codigo: opcao?.ticker ?? '—',
      precoSimulado,
      premioUltimo,
      volUltimo,
      dataUltimo: opcao?.dataUltimoNegocio ?? null,
      volUsada: p.vol,
      delta: porOpcao.delta,
      gama: porOpcao.gama,
      tetaDia: porOpcao.teta,
      tetaPct: precoSimulado > 0 ? (porOpcao.teta / precoSimulado) * 100 : 0,
      vega,
    },
    totais: {
      totalSimulado: precoSimulado * p.qtd,
      // P&L com o mesmo preço mostrado na tabela, para a conta bater com a tela
      pl: p.signed * (precoSimulado - p.entrada) * p.qtd,
      delta: porOpcao.delta * p.qtd,
      gama: porOpcao.gama * p.qtd,
      tetaDia: porOpcao.teta * p.qtd,
      vega: vega * p.qtd,
    },
  };
};

export { cotacaoDaOpcao };
export type { CotacaoOpcao, LinhaCotacao, TotaisCotacao };
