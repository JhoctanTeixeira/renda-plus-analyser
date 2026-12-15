// Faixa visível de uma escala de preço: de (valor de baixo) até ate (valor de cima)
export type FaixaDeEscala = { de: number; ate: number };

// Estado da última sincronização: a faixa da escala da ação e a faixa do petróleo naquele momento
export type EstadoDaSincronia = { acao: FaixaDeEscala; petroleo: FaixaDeEscala };

const meio = (faixa: FaixaDeEscala): number => (faixa.de + faixa.ate) / 2;
const altura = (faixa: FaixaDeEscala): number => faixa.ate - faixa.de;

// Aplica à escala do petróleo o mesmo zoom e o mesmo deslocamento vertical que a escala da ação sofreu (proporcionalmente)
export const mapearEscalaDoPetroleo = (anterior: EstadoDaSincronia, acaoNova: FaixaDeEscala): FaixaDeEscala => {
  const alturaAcao = altura(anterior.acao);
  const alturaPetroleo = altura(anterior.petroleo);
  if (alturaAcao <= 0 || alturaPetroleo <= 0) return anterior.petroleo;
  const zoom = altura(acaoNova) / alturaAcao;
  const deslocamento = (meio(acaoNova) - meio(anterior.acao)) / alturaAcao;
  const novoMeio = meio(anterior.petroleo) + deslocamento * alturaPetroleo;
  const novaAltura = alturaPetroleo * zoom;
  return { de: novoMeio - novaAltura / 2, ate: novoMeio + novaAltura / 2 };
};
