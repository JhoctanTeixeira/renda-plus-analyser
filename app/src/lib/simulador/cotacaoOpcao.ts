import { position } from '../financas/position';
import type { OpcaoImportada, Situacao } from '../planilha/planilhaOpcoes';
import { positionParams, volatilidadeDoPremio, type PricingParams } from './simulator';

// Uma linha da cotação no formato da corretora: preço simulado, último negócio e gregas por opção
type LinhaCotacao = {
  codigo: string;
  situacao: Situacao | null;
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

// Cotação da opção: a linha da tabela e o preço total simulado da position (preço × quantidade)
type CotacaoOpcao = { linha: LinhaCotacao; totalSimulado: number };

// Preço de negociação da B3 tem tick de R$ 0,01: o preço simulado é mostrado arredondado para centavos
const arredondarCentavos = (valor: number): number => Math.round(valor * 100) / 100;

// Cotação de uma opção com os parâmetros da simulação. Gregas seguem o lado escolhido (venda inverte o sinal) e Vega é por 1,00 de volatilidade, como na corretora.
const cotacaoDaOpcao = (p: PricingParams, opcao: OpcaoImportada | null): CotacaoOpcao => {
  const porOpcao = position({ ...positionParams(p), qtd: 1 }, p.S, p.vol, p.diasAte);
  const precoSimulado = arredondarCentavos(porOpcao.preco);
  const premioUltimo = opcao?.premio ?? null;
  const negocio = opcao ? { precoAcao: opcao.precoAcao, data: opcao.dataUltimoNegocio } : null;
  const volUltimo = premioUltimo !== null ? volatilidadeDoPremio(p, premioUltimo, negocio) : null;
  const vega = porOpcao.vega * 100;
  return {
    linha: {
      codigo: opcao?.ticker ?? '—',
      situacao: opcao?.situacao ?? null,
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
    totalSimulado: precoSimulado * p.qtd,
  };
};

export { cotacaoDaOpcao };
export type { CotacaoOpcao, LinhaCotacao };
