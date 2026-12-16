# Plano: visão Trava no simulador

Última atualização: 2026-12-15

Plano de implementação da trava de baixa de PUT (*bull put spread*) no Renda Plus Analyser. A fase 1 cobre o cálculo puro e a visão Trava no simulador. A calculadora em modo trava e o ajuste de proventos ficam para as fases seguintes. Nenhuma dependência nova é necessária.

## 🎯 Objetivo

Mostrar, para uma venda de PUT protegida por uma compra de PUT no mesmo vencimento:

- o crédito líquido da operação;
- a largura da trava (distância entre os strikes);
- a perda máxima;
- o breakeven;
- as curvas de cada perna e da soma, hoje e no vencimento.

## 1. Cálculo puro (`app/src/lib/simulador/trava.ts`)

Funções sem React, com teste em `trava.test.ts`.

| Item | Fórmula (`qtd` em opções) |
| --- | --- |
| Crédito líquido por opção | prêmio da venda − prêmio da compra |
| Largura | strike da venda − strike da compra |
| Perda máxima | (largura − crédito) × `qtd` |
| Breakeven | strike da venda − crédito líquido |

Validações:

- o strike da compra precisa ser menor que o da venda;
- o crédito líquido precisa ser maior que zero.

Caso de referência para o teste: venda strike 37,48 com prêmio 0,88; compra strike 35,00 com prêmio 0,25; 1.000 opções. Resultado esperado:

- crédito: R$ 0,63 por opção (R$ 630,00 no total);
- largura: R$ 2,48;
- perda máxima: R$ 1.850,00;
- breakeven: R$ 36,85.

## 2. Tipo e estado

- Acrescentar `'trava'` ao tipo `View` (`components/organisms/Simulator/types/Simulator.types.ts`) e ao `VisaoSimulador` (`components/molecules/ViewExplanation/types/ViewExplanation.types.ts`). São dois tipos duplicados, então os dois mudam juntos.
- Guardar a perna comprada da trava em `store/simuladorSlice.ts`, para entrar no `localStorage` que já existe (`simulador-store-v1`). A perna vendida não é guardada: é a posição do simulador.

## 3. Visão no simulador

- Opção **Trava** no `SegmentedControl` de `Simulator.tsx`, com a explicação em `ViewExplanation`.
- Novo componente `TravaSimulator/`. A perna vendida é a posição do simulador (C/V venda e tipo PUT), sem formulário próprio, para não repetir campos na tela. A perna comprada tem só strike, preço de entrada e volatilidade (molécula `PernaCompraTrava`), e herda vencimento e quantidade da venda.
- Resumo acima do gráfico com crédito, largura, perda máxima e breakeven.
- Gráfico com a curva da perna de venda, a da perna de compra e a soma, hoje e no vencimento.
- Linhas de referência nos dois strikes e na perda máxima, com `createPriceLine`, como os outros níveis do gráfico.
- Estado vazio: sem cotação, aparece "Preencha a cotação do ativo para ver a trava."; com a posição em outro lado ou tipo que não PUT vendida, aparece "Escolha Venda e PUT na posição acima para ver a trava.". Com as duas pernas, o gráfico aparece quando a trava é válida.
- Decisão de 2026-12-15: a quantidade vem da posição, então a trava depende dela. Isso evita repetir campos (C/V, tipo, vencimento, strike, quantidade, preço de entrada e volatilidade) em dois blocos da mesma tela.

## 4. Calculadora em modo trava (fase 2)

- ✅ Feito: o simulador publica à calculadora o preço de entrada da venda (o mesmo da trava, como o último negócio da opção importada) e a compra de proteção (strike, prêmio e volatilidade). O gráfico usa o mesmo preço de entrada no equilíbrio.
- ✅ Feito: a calculadora ganha o interruptor **Mostrar trava de proteção**, desligado por padrão. A venda é a PUT da própria calculadora e a compra vem do simulador. Mostra crédito líquido, perda máxima, breakeven da trava e o resultado no vencimento sem e com a trava.
- Pendente: a compra não é editada dentro da calculadora (vem do simulador), e a tabela comparativa ainda é um par de resultados, não uma tabela de cenários.
- Pendente: a garantia da trava vira campo de entrada. Ela depende das regras da corretora e da B3, então não é fixada no código.

## 5. Proventos (fase 3)

- Interruptor de ajuste no formulário da trava, que desloca os dois strikes pelo valor do provento antes do cálculo.
- O gráfico mostra as curvas antes e depois do ajuste.
- A data-com e a data-ex ficam documentadas no guia de PUT (`PutGuide`).

## 6. Verificação

- Testes unitários do cálculo, incluindo o caso de referência e as validações.
- Teste de componente para o resumo da trava.
- Script de Playwright no modelo de `navegacao.js`: preencher as duas pernas, conferir o resumo, trocar de página e recarregar a aba.
- `npm run lint` sem avisos, `tsc --noEmit`, `npm run build` e `npx vitest run`.
- Entrada pendente no `CHANGELOG.md`. Nada é publicado em `main` sem pedido explícito.

## 7. Ordem de entrega

1. Cálculo puro com testes. ✅ Feito em `lib/simulador/trava.ts`, com 4 testes, incluindo o caso de referência.
2. Tipos e estado. ✅ Feito: `'trava'` nos dois tipos de visão, e as duas pernas em `pernasTrava` na store (`simuladorSlice`), com exemplo inicial documentado.
3. Visão Trava no simulador, com resumo e gráfico. ✅ Parcial: visão, pernas fixas, resumo com os quatro números e gráfico (cada perna, a soma hoje e no vencimento). Linhas de referência nos dois strikes, no breakeven e na perda máxima (`ReferenceLine` do Recharts, com eixo de preço numérico). Gate ligado só à cotação e à taxa (a quantidade não é exigida).
4. Verificação no navegador e ajustes visuais com o responsável pelo produto. ✅ Validado no navegador: resumo com cotação e sem quantidade (crédito R$ 0,63, perda máxima R$ 1.850,00), sem estouro horizontal em 390 px e sem erros de página. Ajuste: rótulos de strike e breakeven saíram do gráfico, porque se sobrepunham no celular; as linhas ficam tracejadas. Pendências: a mensagem "Informe a quantidade e a cotação do ativo para ver a cotação da opção." (bloco de posição, compartilhado com a Basket) aparece também na Trava; o estado vazio de cotação não foi reproduzido, porque a cotação vem preenchida pela brapi. Aguarda decisão do responsável pelo produto.
5. Calculadora em modo trava. ✅ Parcial: interruptor "Mostrar trava de proteção" (desligado por padrão), com crédito, perda máxima, breakeven e resultado no vencimento sem e com a trava. Pendente: edição da compra dentro da calculadora, tabela de cenários e garantia.
6. Ajuste de proventos.

## ⚠️ Riscos e limitações

- As visões 3D e Preço × vol. não entram na fase 1. Elas precisariam somar as duas pernas na superfície.
- A planilha importada não tem bid/ask por perna. Esse dado fica fora desta fase.
- Regras de garantia e de margem dependem da corretora e da B3. O app não deve exibir um valor de garantia como fato sem essa confirmação.

## ❓ Decisões em aberto

- A trava é uma visão nova no simulador (proposta deste plano) ou uma ação dentro da cesta que monta duas pernas?
- A fase 1 é validada visualmente antes de começar a calculadora?
