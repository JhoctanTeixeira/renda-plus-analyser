# Cálculos

Última atualização: 2026-12-10

Cada fórmula fica em `app/src/lib/` como função pura e tem teste em `*.test.ts`. Ao mudar uma fórmula, mude o teste junto e atualize este documento.

## Calculadora de retorno (`lib/calculator.ts`)

| Item | Cálculo |
| --- | --- |
| Garantia | informada, ou `strike × quantidade` quando não é informada |
| Prêmio total | `prêmio × quantidade` |
| Resultado | com recompra: `(prêmio − recompra) × quantidade`. Sem recompra, com preço da ação abaixo do strike (exercício): `(prêmio − (strike − preço)) × quantidade`. Nos demais casos: prêmio total |
| Retorno da operação | `resultado ÷ garantia × 100` |
| Retorno máximo | `prêmio total ÷ garantia × 100` |
| Juros da garantia | `garantia × ((1 + taxa)^(dias ÷ 365) − 1)`, só com dias informados |
| Retorno total (com juros) | `(resultado + juros) ÷ garantia × 100` |
| Anualizado (simples) | `retorno × 365 ÷ dias`, só com dias informados |

Obrigatórios: prêmio, quantidade e strike. Dias são opcionais, e quantidade e dias precisam ser inteiros.

## Projeção de patrimônio (`lib/projection.ts`)

- **SELIC:** o valor digitado é anual. A conversão para o mês é `(1 + SELIC)^(1/12) − 1`.
- **Operação:** a taxa é mensal, em decimal.
- **Saldo antes dos juros (B):** no mês 1 é `aporte inicial + extra do mês`. Nos demais meses é `saldo anterior + aporte mensal + extra do mês`.
- **Total com juros (C):** `B × operação + B × SELIC mensal + B`.
- **Lucro RF (D):** `B × SELIC mensal`. **Lucro OP (E):** `B × operação`. **Lucro total (F):** `C − B`.

Limitação conhecida: as taxas de operação e de SELIC são somadas no mesmo mês, sem composição. Isso está registrado na própria explicação da seção.

## Black-Scholes e gregas (`lib/blackScholes.ts`, `lib/position.ts`)

- Prazo em anos: dias úteis ÷ 252, como na precificação da B3.
- `bs(tipo, S, K, T, vol, r)` devolve o preço e as gregas de uma put ou call europeia.
- **Volatilidade implícita:** `impliedVolatility` procura por bisseção, entre 0,1% e 500%, a volatilidade cujo preço teórico iguala o prêmio. Devolve `null` quando não há solução.
- `position` agrega o preço, o P&L e as gregas de uma posição (quantidade, lado e prêmio de entrada).

## Bandas de Bollinger (`lib/bollinger.ts`)

- Linha central: média simples dos últimos N fechamentos (padrão 20).
- Bandas: média ± K desvios padrão (padrão 2), com desvio populacional, como na TradingView.

## Janelas do gráfico (`lib/chartWindow.ts`)

Janelas de 1M, 3M, 6M, YTD, 1A, 5A e Máx. Cada uma recua um número fixo de dias a partir do último candle. YTD começa em 1º de janeiro do ano do último candle. Máx mostra todo o histórico.

## Operações de PUT (`lib/operations.ts`)

Para cada operação:

| Campo | Cálculo |
| --- | --- |
| S-P | `strike − prêmio` |
| % possível c/ opções | `prêmio ÷ strike` |
| % possível c/ RF | `% possível c/ opções + 0,01` |
| % final c/ opções | `(prêmio − custo de desfazer) ÷ strike` |
| % final c/ RF | `% final c/ opções + 0,01` |
| Lote (R$) | `(prêmio − custo de desfazer) × multiplicador × imposto` |

**Em aberto:** as colunas "c/ RF" somam 0,01 fixo (1 ponto percentual) ao percentual das opções. O código não documenta a origem desse valor, e o autor não se lembra dela. Opções para definir: (a) manter como premissa explícita, com nome de constante e explicação na tela; (b) trocar por uma taxa de renda fixa informada pelo usuário.

Os ganhos (`EarningsSummary`) são somas e médias sobre o campo Lote de cada linha.

## Dias úteis (`lib/diasUteis.ts`)

Conta os dias úteis entre hoje e o vencimento, excluindo fins de semana e os dias sem pregão da B3 listados em [calendario-b3.md](calendario-b3.md). Ao virar o ano, a lista precisa ser atualizada.

## Cotação de uma opção importada (`lib/cotacaoOpcao.ts`)

Usa o prêmio e o strike da planilha importada para calcular a volatilidade implícita e a posição com `impliedVolatility` e `position`. O resultado aparece na tabela de cotação do simulador.
