# Cálculos

Última atualização: 2026-12-15

Cada fórmula fica em `app/src/lib/` como função pura e tem teste em `*.test.ts`. Ao mudar uma fórmula, mude o teste junto e atualize este documento.

## 🧮 Calculadora de retorno (`lib/calculator.ts`)

| Item | Cálculo |
| --- | --- |
| Garantia | informada, ou `strike × quantidade` quando não é informada |
| Prêmio total | `prêmio × quantidade` |
| Resultado | com recompra: `(prêmio − recompra) × quantidade`. Sem recompra, com preço da ação abaixo do strike (exercício): `(prêmio − (strike − preço)) × quantidade`. Nos demais casos: prêmio total |
| Retorno da operação | `resultado ÷ garantia × 100` |
| Retorno máximo | `prêmio total ÷ garantia × 100` |
| Juros da garantia | `garantia × ((1 + taxa)^(dias ÷ 252) − 1)`, só com dias úteis informados (base 252, como o simulador) |
| Retorno total (com juros) | `(resultado + juros) ÷ garantia × 100` |
| Anualizado (simples) | `retorno × 252 ÷ dias`, só com dias úteis informados |

Obrigatórios: prêmio, quantidade e strike. Dias são opcionais, e quantidade e dias precisam ser inteiros.

O prêmio inicial é o preço de entrada da primeira opção da cesta, que é a posição de referência do simulador (com o prêmio da planilha quando a entrada está vazia). Sem essa opção, o campo começa vazio. O usuário pode alterar o valor.

## 💰 Projeção de patrimônio (`lib/projection.ts`)

- **SELIC:** o valor digitado é anual. A conversão para o mês é `(1 + SELIC)^(1/12) − 1`.
- **Operação:** a taxa é mensal, em decimal.
- **Valor investido:** soma dos aportes até o mês (aporte inicial, aportes mensais e extras), sem juros. É a linha "Valor investido" do gráfico e do detalhe.
- **Saldo antes dos juros (B):** no mês 1 é `aporte inicial + extra do mês`. Nos demais meses é `saldo anterior + aporte mensal + extra do mês`. B já traz os juros dos meses anteriores, por isso não é o valor investido.
- **Total com juros (C):** `B × operação + B × SELIC mensal + B`.
- **Lucro RF (D):** `B × SELIC mensal`. **Lucro OP (E):** `B × operação`. **Lucro total (F):** `C − B`.
- **Resumo por prazo:** "Com aporte" é `B − extra do mês`. "Sem aporte" é o mesmo cálculo de B numa simulação sem aporte mensal nem extras, só com o aporte inicial. As duas colunas usam a mesma base (saldo antes dos juros do mês).
- **Juros acumulados:** `total com juros (C) − valor investido`.

Decisão registrada: as taxas de operação e de SELIC são somadas no mesmo mês, sem composição. Isso é uma aproximação mantida de propósito, porque compor mudaria os números exibidos. Se a fórmula mudar, é preciso definir como cada coluna (D, E e F) passa a ser calculada, e atualizar o teste e a explicação da seção.

## 📐 Black-Scholes e gregas (`lib/blackScholes.ts`, `lib/position.ts`)

- Prazo em anos: dias úteis ÷ 252, como na precificação da B3.
- `bs(tipo, S, K, T, vol, r)` devolve o preço e as gregas de uma put ou call europeia.
- **Volatilidade implícita:** `impliedVolatility` procura por bisseção, entre 0,1% e 500%, a volatilidade cujo preço teórico iguala o prêmio. Devolve `null` quando não há solução.
- `position` agrega o preço, o P&L e as gregas de uma posição (quantidade, lado e prêmio de entrada).

## 📈 Bandas de Bollinger (`lib/bollinger.ts`)

- Linha central: média simples dos últimos N fechamentos (padrão 20).
- Bandas: média ± K desvios padrão (padrão 2), com desvio populacional, como na TradingView.

## 🪟 Janelas do gráfico (`lib/chartWindow.ts`)

Janelas de 1M, 3M, 6M, YTD, 1A, 5A e Máx. Cada uma recua um número fixo de dias a partir do último candle. YTD começa em 1º de janeiro do ano do último candle. Máx mostra todo o histórico.

## 📒 Operações de PUT (`lib/operations.ts`)

Para cada operação:

| Campo | Cálculo |
| --- | --- |
| Strike − prêmio | `strike − prêmio` |
| Retorno máx. (opções) | `prêmio ÷ strike` |
| Retorno máx. (RF) | `Retorno máx. (opções) + 0,01` |
| Retorno final (opções) | `(prêmio − recompra) ÷ strike` |
| Retorno final (RF) | `Retorno final (opções) + 0,01` |
| Resultado (R$) | `(prêmio − recompra) × multiplicador × imposto` |

Na tela, o campo de custo de recompra aparece como "Recompra" (o campo interno continua `custo`).

**Premissa em aberto:** as colunas "(RF)" somam 1 ponto percentual (`PREMISSA_RF_PONTOS = 0,01` em `lib/operations.ts`) ao percentual das opções. A origem do valor não está documentada e o autor não se lembra dela. Para decidir: (a) manter como premissa, explicada na tela; ou (b) trocar por uma taxa informada pelo usuário. Até lá, o valor fica explícito no código.

Os ganhos (`EarningsSummary`) são somas e médias sobre o campo Resultado (R$) de cada linha.

## 📅 Dias úteis e datas (`lib/diasUteis.ts`)

- `diasUteisAte(venc)`: dias úteis de hoje até o vencimento, contando hoje e o vencimento. Zero se o vencimento já passou.
- `diasUteisEntre(inicio, fim)`: dias úteis entre duas datas dd/mm/aaaa, contando as duas.
- `diasCorridosEntre(inicio, fim)`: dias corridos entre duas datas, sem valor negativo.
- `diasUteisAteVencimento(venc, hoje)`: dias úteis de hoje até o vencimento, contando os dois, como o simulador. Nulo se o vencimento está incompleto ou já passou. A calculadora de retorno usa como valor inicial do campo "Dias úteis até o vencimento", que o usuário pode alterar.
- `somarDiasCorridos(data, n)`: soma dias corridos a uma data dd/mm/aaaa.
- `hojeComoTexto()`: data de hoje em dd/mm/aaaa.

Exclui fins de semana e os dias sem pregão da B3 listados em [calendario-b3.md](calendario-b3.md). Ao virar o ano, a lista precisa ser atualizada.

## 🧮 Simulador: volatilidade e controles dos gráficos (`lib/simulator.ts`)

- **Volatilidade de cada perna da cesta** (`paramsPerna`), nesta ordem:
  1. a volatilidade digitada na perna (em %);
  2. a volatilidade implícita da mesma opção na planilha importada, quando a perna corresponde a uma opção importada (mesmo tipo, strike e vencimento);
  3. a volatilidade implícita calculada a partir do preço de entrada.
  Se o preço de entrada for a única informação, a volatilidade implícita reproduz esse preço e o resultado de hoje sai zero. Por isso o exemplo padrão da cesta traz 32% digitados.
- **Modo "Passagem do tempo"** (`curveDefinitions('tempo', ...)`): as curvas "hoje" e "data do controle" usam a data escolhida no controle; as com data fixa (ex.: o vencimento) não mudam. A data vai de hoje (ou do último negócio da opção importada) até o vencimento. Os dias úteis restantes são `diasUteisEntre(data escolhida, vencimento)`. O marcador e o rótulo acompanham o arrasto, e o gráfico só é recalculado ao soltar o controle.
- **Controle de volatilidade**: o gráfico também só é recalculado ao soltar o marcador.
- **Modo "Variação da volatilidade"** (`curveDefinitions('vol', ...)`): duas curvas, a da volatilidade escolhida (em %, de 5% a 80%) e a da volatilidade atual da posição.
- **Modo "Datas relevantes"**: curvas definidas pela tabela de curvas do usuário.

## ⇆ Trava de baixa de PUT (`lib/simulador/trava.ts`)

A perna vendida é a primeira opção da cesta (PUT vendida, com strike, quantidade, vencimento e preço de entrada dela). Sem preço de entrada digitado, a venda usa o prêmio da mesma opção na planilha importada; sem ela, a trava não aparece. A perna comprada é outra PUT do mesmo vencimento, com a mesma quantidade e strike menor. Só strike, preço de entrada e volatilidade da compra são escolhidos na visão.

| Item | Cálculo (`qtd` em opções) |
| --- | --- |
| Crédito líquido por opção | prêmio da venda − prêmio da compra |
| Largura por opção | strike da venda − strike da compra |
| Perda máxima total | (largura − crédito líquido) × `qtd` |
| Breakeven da ação | strike da venda − crédito líquido |

Válida só com strike da compra menor que o da venda, crédito líquido maior que zero, e quantidades iguais, inteiras e positivas. Fora disso, a tela mostra a explicação e não os números.

- **Equilíbrio da venda** (`equilibrioDaVenda`): strike da venda menos o prêmio recebido. Com a compra nesse strike, a perda máxima da trava é exatamente o prêmio pago pela compra × quantidade, e o breakeven é o equilíbrio mais o prêmio pago.
- **Sugestão da compra** (`sugerirCompraImportada`): PUT importada do mesmo vencimento da venda, com prêmio menor que o da venda, no strike mais próximo do equilíbrio da venda.
- **Sem opções importadas** (`sugerirCompraPelaRegra`): strike mais próximo do equilíbrio da venda, com prêmio de Black-Scholes e volatilidade de 32%. Exemplo ilustrativo, marcado como tal na tela.
- O exemplo inicial (`PERNA_COMPRA_PADRAO`, strike 35,00 e prêmio 0,25) só aparece se nenhuma das duas sugestões existir.
- Compra digitada pelo usuário vale só para a opção da venda em que foi digitada (strike e vencimento). Ao mudar a opção da venda, a compra volta à sugestão (`chaveDaVendaTrava`).
- **Resultado no vencimento** (`resultadosNoVencimento`), em reais, com a quantidade e um preço `S` da ação no vencimento. Sem a trava: (prêmio − máx(0; strike − S)) × qtd. Com a trava: (crédito líquido − máx(0; strike da venda − S) + máx(0; strike da compra − S)) × qtd. Sem `S`, nenhum resultado é mostrado. Na calculadora, o interruptor "Mostrar trava de proteção" liga esse cálculo, com a compra vinda do simulador.

## 📈 Dica do gráfico (`QuoteTooltip`)

Mostra a data de hoje, a cotação de referência (preço atual), a cotação sob o cursor com a variação em percentual, e o resultado de cada curva nesse preço.

## 🎯 Cotação de uma opção importada (`lib/cotacaoOpcao.ts`)

Usa o prêmio e o strike da planilha importada para calcular a volatilidade implícita e a posição com `impliedVolatility` e `position`. O resultado aparece na tabela de cotação do simulador.

A volatilidade do último negócio (`volatilidadeDoPremio`, em `lib/simulador/simulator.ts`) usa a cotação da ação e a data do próprio negócio, com os dias úteis entre essa data e o vencimento (base 252). Se a planilha não traz a cotação da ação, usa a cotação de hoje e os dias até o vencimento.

Sem preço de entrada digitado, o simulador usa o prêmio do último negócio e mostra a volatilidade implícita no campo Volatilidade, que o cálculo usa. Digitar outra volatilidade substitui esse valor.

## 🌊 Faixa esperada até o vencimento e outros recursos do gráfico (`lib/graficos/faixaEsperada.ts`, `lib/graficos/rsi.ts`)

- **Faixa esperada:** `superior = preço × e^(vol × √(dias úteis ÷ 252))` e `inferior = preço × e^(−vol × √(dias úteis ÷ 252))`. O preço é o último fechamento, a volatilidade e os dias úteis vêm do simulador (vencimento na lista da plataforma). É uma estimativa pelo modelo lognormal, não uma previsão.
- **Média de 50 dias:** média simples dos últimos 50 fechamentos, a mesma função das bandas com desvio zero.
- **RSI (14):** média de Wilder dos ganhos e das perdas de cada fechamento; `RSI = 100 − 100 ÷ (1 + ganho médio ÷ perda média)`. Sem perdas, vale 100; sem ganhos nem perdas, vale 50. Linhas de referência em 30 e 70.
- **Catálogo de indicadores (`lib/indicadores/catalogo.ts`):** 126 indicadores vêm da biblioteca `trading-signals` (8.4.1), com os parâmetros padrão de cada um, e são carregados só quando um deles é ligado. Os sobrepostos são desenhados sobre o preço; os de painel ocupam um espaço próprio abaixo dele, com no máximo dois ao mesmo tempo. No total, no máximo cinco indicadores ficam ligados. O estocástico tem linhas de referência em 20 e 80. Bollinger e RSI têm cálculo próprio (`lib/graficos`). O cálculo do Black-Scholes e das gregas continua no próprio projeto.
- **Linha de vencimento:** marcador no dia do vencimento do simulador; a janela de tempo termina nele quando ele está depois do último candle.

