import type { Tipo } from '../financas/blackScholes';
import { mesDoVencimento, type OpcaoImportada } from '../planilha/planilhaOpcoes';

// Strikes reais conhecidos (PETR4: lista visível na plataforma). Demais ativos recebem strikes ao redor da cotação.
const STRIKES_REAIS: Record<string, number[]> = {
  PETR4: [32.23, 32.48, 32.73, 32.98, 33.23, 33.73, 34.23, 34.73, 34.98, 35.23, 35.48, 35.73, 35.98, 36.48, 36.73, 36.98, 37.23, 37.48],
};

// Strikes de um ativo: os reais, quando conhecidos; senão, uma faixa em torno da cotação
const strikesBase = (ativo: string, S: number): number[] => {
  const reais = STRIKES_REAIS[ativo];
  if (reais) return reais;
  const passo = S < 10 ? 0.25 : S < 50 ? 0.5 : 1;
  const base = Math.round(S / passo) * passo;
  const lista: number[] = [];
  for (let i = -12; i <= 12; i++) {
    const k = Math.round((base + i * passo) * 100) / 100;
    if (k > 0) lista.push(k);
  }
  return lista;
};

// Com planilha importada, a lista traz só os strikes dela; sem planilha, os strikes do ativo. Sem repetição e em ordem
const strikesForAsset = (ativo: string, S: number, importados: number[] = []): number[] => {
  if (importados.length > 0) return [...new Set(importados)].sort((a, b) => a - b);
  return strikesBase(ativo, S);
};

// Distância, em R$, entre a cotação e o strike sugerido (PUT um pouco fora do dinheiro)
const DESLOCAMENTO_STRIKE_SUGERIDO = 2;

// Strike da lista mais próximo do alvo
const strikeMaisProximo = (lista: number[], alvo: number): number =>
  lista.reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a));

// Strike sugerido: o da lista mais próximo de R$ 2,00 abaixo da cotação
const strikeSugerido = (lista: number[], S: number): number => strikeMaisProximo(lista, S - DESLOCAMENTO_STRIKE_SUGERIDO);

// Strike atual se existir na lista; senão, o sugerido
const effectiveStrike = (lista: number[], atual: number, S: number): number => {
  if (lista.includes(atual)) return atual;
  return strikeSugerido(lista, S);
};

// Strikes oferecidos na escolha: os importados com o mesmo tipo e vencimento; sem eles, a lista da série
const strikesParaEscolha = (lista: number[], opcoes: OpcaoImportada[], tipo: Tipo, venc: string): number[] => {
  const doVencimento = opcoes.filter((opcao) => opcao.tipo === tipo && mesDoVencimento(opcao.mes) === venc).map((opcao) => opcao.strike);
  if (doVencimento.length === 0) return lista;
  return [...new Set(doVencimento)].sort((a, b) => a - b);
};

export { strikesForAsset, strikeSugerido, effectiveStrike, strikesParaEscolha };
