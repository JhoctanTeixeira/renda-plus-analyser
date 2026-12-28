# Changelog

Registro das mudanças mais recentes da branch `develop`, da mais nova para a mais antiga. Cada linha traz o hash do commit.

## Entregas de 2026-12-28

- Projeção de patrimônio: "Valor investido" (gráfico e detalhe mês a mês) passa a somar só os aportes. Antes mostrava o saldo com os juros dos meses anteriores, por isso ficava colado ao total com juros. "Sem aporte" é recalculado sem aporte mensal nem extras. O total com juros não muda.
- Simulador, visão Trava: o gráfico é separado em dois. "Trava" mostra só as curvas da trava (hoje e no vencimento), e "Pernas" mostra a venda e a compra. Antes, a escala era dominada pela perna vendida, e as linhas da trava ficavam achatadas perto de zero.
- Gráfico de candles: com o ativo do simulador no gráfico, a PUT comprada da trava aparece como linha "Strike da trava", com cor escolhível no editor de cores. Antes, o gráfico só mostrava strike e equilíbrio da venda, embora o simulador já publicasse a compra.
- Calculadora: os campos de entrada cabem mais lado a lado: 2 colunas no celular, 3 a partir de md e 4 a partir de xl.
- Cursor: seletores, calendário (setas e dias), interruptores e títulos recolhíveis passam a mostrar a mão ao passar o mouse, como os demais botões.
- Páginas: Guia PUT, Opções importadas, Operações (tabela e ganhos) e Patrimônio mostram o conteúdo direto na página, sem moldura, sombra e cantos arredondados. Só a Home continua em cartões. Os links do menu seguem funcionando.
- Dependências: removida a Plotly (`plotly.js-dist-min` e seus tipos), que já não era usada depois da saída da superfície 3D.
- Simulador: ao mudar strike, vencimento ou tipo de uma opção da cesta, o preço de entrada acompanha a opção. A prioridade é o prêmio da planilha importada; sem ele, o último negócio da brapi da série. Sem nenhum dos dois, a entrada fica vazia, em vez de manter o preço da opção anterior.
- Grade de opções: nova página `/grade`, no menu, com a cadeia de opções da PETR4 pela brapi, só para leitura. Sem token da brapi, as análises de opções existem só para PETR4.
- Simulador: uma opção com strike que a brapi não negocia recebe o strike sugerido entre os que ela negocia, e a volatilidade pode vir da brapi quando ela existe.
- Documentação: README e `docs/arquitetura.md` atualizados para as visões atuais (2D e Trava), a rota `/grade` e a contagem de testes.

## Entregas de 2026-12-18

- Simulador: as visões 3D e Preço × volatilidade saem, com seus componentes e textos. A Home segue com 2D e Trava.
- Simulador: o gráfico fica oculto por padrão e aparece com a caixa "Gráfico". O modo das curvas vira caixas de seleção, uma por vez. A tabela segue sempre visível, com o botão de adicionar no cabeçalho.
- Simulador: as colunas de operação ficaram mais estreitas, e os títulos do cabeçalho centralizados.
- Gráficos: o eixo de preço usa marcas redondas.
- Preço teto: novo cartão na Home com os métodos Bazin, Gordon e Graham, strike editável e custo efetivo da PUT.

## Entregas de 2026-12-17

- Simulador: a posição única saiu. A tabela de opções (antes só da aba 2D) fica sempre visível, acima das visões, e é a única entrada de dados: a primeira opção é a posição de referência do 3D, do preço × volatilidade e da trava, e a calculadora recebe dela o prêmio, a quantidade, o strike e o vencimento.
- Simulador: a tabela segue o formato do opcoes.net nas colunas de operação: C/V, quantidade, tipo, vencimento, strike, código, preço de entrada e volatilidade digitada. Preço simulado, último negócio, volatilidade e gregas ficam à direita, com o total e as gregas somadas no rodapé.
- Simulador: preço de entrada em branco usa o prêmio da mesma opção na planilha importada. Mudar strike, vencimento ou tipo traz prêmio e volatilidade dela, e uma opção fora da planilha limpa a volatilidade e avisa.
- Simulador: versões anteriores guardavam a posição única no navegador; esses campos saem ao carregar a página.
- Simulador: "Adicionar opção" sugere o strike mais próximo de R$ 2,00 abaixo da cotação. A cotação do ativo deixa de definir o strike sozinha e deixa de vir da planilha importada.

## Entregas de 2026-12-16

- Simulador: na cesta, as gregas de cada linha são por opção, como no opcoes.net, e o rodapé soma delta, gama e theta pela quantidade de cada opção. A Vega fica em branco no rodapé. O total continua com sinal (venda positivo, compra negativo).
- Simulador: a cesta e a posição única usam a mesma tabela de cotação (`QuoteTable`), com as mesmas colunas de preço simulado, último negócio, volatilidade e gregas. A cesta acrescenta as colunas de operação antes da cotação. A tabela de cotação deixa de ser duplicada.
- Simulador: o botão "Adicionar opção" fica acima da tabela da cesta, fora da moldura do gráfico; "Adicionar curva" fica abaixo do gráfico. A linha da cesta vem de `cotacaoDaOpcao`, a mesma função da posição única.
- Simulador: a 2D vira tabela, na ordem de colunas da tela de referência. A lista de opções tem linha por opção, com total, último negócio da opção importada e gregas, e o rodapé soma o total, o delta, a gama e o theta em reais. Os cartões de opção e o cartão de curvas saem.
- Simulador: as curvas são editadas numa tabela, com uma coluna de volatilidade por opção. Digitar a volatilidade numa opção vale só para ela; em branco, ela usa a própria volatilidade (ou a do controle no modo de volatilidade). Remover uma opção tira a volatilidade dela das curvas.
- Simulador: a aba 2D passa a ser a análise completa. Lista de opções (cesta) com total de hoje e as curvas de payoff, delta e theta somadas entre as opções, nos três modos (datas, passagem do tempo e volatilidade). A aba Basket sai, e quem tinha a visão Basket salva cai na 2D. A trava continua como aba própria, por enquanto.
- Simulador: a 2D não depende mais da quantidade da posição acima; ela usa só a cotação e os juros. A posição continua valendo para 3D, Trava e Preço × volatilidade.
- Simulador e gráfico: o preço de entrada da venda é o mesmo da trava (ex.: R$ 0,83 do último negócio da opção importada, em vez do preço simulado). O equilíbrio do gráfico e o da trava passam a bater.
- Calculadora: interruptor "Mostrar trava de proteção", desligado por padrão, com crédito líquido, perda máxima, breakeven da trava e o resultado no vencimento sem e com a trava. A compra de proteção vem do simulador.
- Calculadora: sem preço da ação no vencimento, os resultados sem e com a trava usam o strike de proteção como cenário de trava exercida. Um preço digitado substitui esse cenário.
- Calculadora: o cartão "Lucro máximo com a trava" mostra o crédito líquido total (crédito por opção × quantidade). Os valores dos cartões são coloridos pelo sinal (ganho e perda).
- Interface: novo átomo `SwitchField` (interruptor do Chakra).
- Faixa do topo: dólar PTAX de venda (série 1 do Banco Central, último valor publicado), ao lado da Selic no desktop e como terceiro slide no celular. Só para consulta, sem entrar em cálculo.
- Documentação: fórmula do resultado no vencimento em `calculos.md` e estado da fase 2 em `plano-visao-trava.md`.

## Entregas de 2026-12-15

- Trava: a perna vendida é a própria posição do simulador, sem o formulário repetido; a perna comprada mostra só opção importada, strike, preço de entrada e volatilidade, e herda vencimento e quantidade da venda. A trava exige quantidade na posição.
- Trava: o resumo separa as unidades (crédito e largura por opção; perda máxima total); a compra do exemplo e a do modelo aparecem marcadas como "Exemplo ilustrativo".
- Trava: a compra sugerida vem da opção importada do mesmo vencimento; sem opções importadas, o prêmio vem do modelo com volatilidade de 32%.
- Trava: a compra digitada à mão vale só para a opção da venda em que foi digitada; ao mudar a opção da venda, a compra volta à sugestão automática.
- Trava: a compra de proteção é sugerida no strike mais próximo do equilíbrio da venda (strike menos prêmio), em vez de R$ 2,00 abaixo. Com a compra nesse strike, a perda máxima passa a ser o prêmio pago pela proteção.
- Documentação: fórmulas da trava em `calculos.md`, componentes em `arquitetura.md`, chaves da store Redux em `dados-e-armazenamento.md`.

## Alterações anteriores

- Entenda: cada tópico fica num único passo do guia. Antes, o título de um tópico (ex.: "1. O papel de cada linha" no Bollinger) era um passo e a lista dele caía no passo seguinte. Agora título e lista formam um bloco só, e a Calculadora de Retorno junta premissas e tabela, e os cálculos com a nota de fonte.
- Entenda: a altura do passo acompanha o conteúdo do passo atual, sem vão em branco quando há passos mais longos; o corpo do diálogo não rola mais sozinho ao trocar de passo.
- Entenda: espaçamento dos textos dentro dos passos ajustado (sem margem inferior sobrando).
- Entenda: as fontes saem do rodapé do diálogo e viram o último passo do carrossel.
- Indicadores: a linha de preço da ação aparece no topo de Ligados, com seletor de cor (padrão dourado); não entra na contagem de ligados e o gráfico usa a cor escolhida na linha de preço.
- Gráfico: as linhas de strike e equilíbrio mostram o código da opção selecionada na planilha importada no rótulo (ex.: "<código> · Strike"), e o eixo do tempo mostra esse código junto da data do vencimento (ex.: "<código> 19/02/27"). Sem planilha importada ou sem opção correspondente, os rótulos ficam só com o nome ou a data.
- Gráfico: o marcador do vencimento fica abaixo da linha do vencimento e mostra o código da opção (ex.: "<código>"), e "Vencimento" quando não há opção; o texto longo "<código> · Vencimento" era cortado na borda do gráfico
- Simulador e calculadora: o estado (campos, visão, modo e cotação aplicada) passa para uma store Redux, e a calculadora só se atualiza quando o simulador muda de conteúdo; ao trocar de página ou recarregar a aba, a simulação e o cálculo continuam (guardados no localStorage)
- Gráfico: os rótulos de strike e equilíbrio mostram o prêmio simulado ao lado do código (ex.: "<código> (R$ 1,20) · Strike"), quando há código e preço simulado
- Indicadores: no modal, as linhas Strike e Equilíbrio aparecem em Ligados quando o gráfico mostra a opção, com seletor de cor próprio (cor salva no navegador)

## Entregas de 2026-12-14

- Entenda: o diálogo de cada cartão vira um guia em passos, com o `Carousel` do Chakra: um passo por item da explicação, com setas, indicadores e a contagem "Passo X de N". As fontes ficam abaixo do carrossel.
- Guia PUT: layout reorganizado em três blocos (Como funciona, Antes de operar, Na corretora), com o fluxo em caixas e a tabela de cenários no vencimento.

## Simulador e planilha da B3

- Nova visão **Preço × vol.** no simulador: gráfico do resultado por preço, com três volatilidades no vencimento e uma curva de hoje; o seletor de visão ocupa a largura toda e mostra a visão escolhida, inclusive no celular, onde mostra só os ícones
- `e53bcff` (2026-12-14) Volume no eixo de preço (rótulo no fim do eixo), botão de recolher a legenda, ações da linha com estilo único e alinhadas no celular, e regra de remover no CLAUDE.md
- `ea5cc89` (2026-12-09) Importa opções de planilha da B3 no simulador
- `9fe9c92` (2026-12-09) Traz prêmio e volatilidade da planilha ao trocar strike ou vencimento
- `2db0876` (2026-12-09) Tabela de cotação no formato da corretora e campos obrigatórios marcados
- `78a5779` (2026-12-09) Lista de strikes mostra só os da planilha importada
- `dbe8356` (2026-12-09) Dias úteis calculados a partir de hoje, coluna A/I/OTM e gráfico em accordion
- `da1f63b` (2026-12-09) Planilha só na sessão, accordion das curvas e tooltips na tabela de cotação
- `95d5e62` (2026-12-09) Tira tooltips da cotação, legenda em "Entenda este bloco" e curvas começam fechadas
- `7b852f1` (2026-12-09) Seletor próprio no lugar do nativo, legenda única na seção do simulador
- `6fa4c3b` (2026-12-09) Strike sugerido perto de R$ 2,00 abaixo da cotação e campos de ativo no topo do card
- `1d5a48f` (2026-12-09) Ativo no topo do simulador e busca automática da cotação
- `48305d2` (2026-12-09) Cotação do ativo consultada ao abrir a página e ao sair do campo
- `e1327e0` (2026-12-09) Campos obrigatórios no topo do simulador e ajustes nos formulários
- `7c2c550` (2026-12-09) Calculadora de retorno preenchida pelo simulador e garantia opcional
- `9672391` (2026-12-09) Tira KPIs e linha de total, e leva seletor de visão para perto dos gráficos

## Gráfico de candles (Bollinger)

- Barra do gráfico: ícones de 16 px e textos de 12 px nas abas e nos botões; ícone do pregão aberto em verde com pisco suave (parado com "reduzir movimento")
- Barra do gráfico: abas, +, opções, informação, baixar imagem e tela cheia com a mesma altura (32 px) e textos em 12 px; informação, baixar imagem e tela cheia saem do cabeçalho do cartão e ficam na barra, junto do + e do menu
- Cabeçalho do desktop: recarregar à esquerda da logo, ícone do pregão com tooltip (verde aberto, âmbar fechado), dicas com tooltip do Chakra em vez do atributo `title`
- `30c11b2` (2026-12-13) Indicadores no menu de opções, pelo diálogo **Indicadores** com busca: 126 indicadores da biblioteca `trading-signals` (médias, tendência, momento, volatilidade, volume e estatística), sobrepostos ao preço ou em painel próprio, com limite de cinco ligados e dois painéis, e valores na legenda
- `5783231` (2026-12-09) Recursos da lightweight-charts no gráfico
- `97e53de` (2026-12-09) Ajusta controles do gráfico e seletores para mobile
- `e930690` (2026-12-09) Controles do gráfico mais compactos no celular
- `43f5d03` (2026-12-09) Barra de período e rodapé ajustados para o celular
- `ccab8ee` (2026-12-09) Tooltips nos cabeçalhos da cotação e mensagem de importação após recarregar
- `0e72720` (2026-12-10) Cabeçalho da cotação sobre o gráfico e tolerância a preços vazios
- `fccb17f` (2026-12-10) Cotação lê os dados aninhados da brapi; linha do candle no gráfico
- `ec82f37` (2026-12-10) Sobreposição do gráfico sem fundo e cabeçalho compacto
- `3ed7e9b` (2026-12-10) Gráfico mostra valores só ao passar o cursor, como no TradingView
- `a58a94c` (2026-12-10) Tela cheia do gráfico ocupa a tela inteira no celular
- `9257dbd` (2026-12-10) Tela cheia do gráfico: contêiner e área do gráfico cortam o excesso

## Páginas, layout e mobile

- Menu lateral recolhido: ícones de 20 px, dicas à direita em portal (sem rolagem da coluna); dicas do Chakra passam a usar portal
- Dicas ao passar o mouse em botões, ícones e itens usam o tooltip do Chakra (sem o atributo `title`): barra do gráfico, lista de tickers, menus e recarregar
- Cabeçalho do desktop em três blocos: recarregar (sutil) à esquerda da logo e do ticker, preço com a variação em pílula, e ícone do pregão (verde aberto, âmbar fechado, com tooltip) e juros; textos em `xs`, divisórias mais visíveis
- Os botões de tela cheia e de modo claro saem do cabeçalho e vão para a coluna lateral (`MenuAcoesLateral`)
- `32e7c51` (2026-12-08) Ajusta o cabeçalho para celular
- `dd9bd40` (2026-12-09) Layout mais limpo, com menos ruído visual no mobile
- `2a85c14` (2026-12-09) Campos da calculadora de retorno em duas colunas no celular
- `4b2bedc` (2026-12-09) Campos do simulador em duas colunas no celular
- `0a3d4d3` (2026-12-09) Valores dos KPIs menores no celular
- `3b3948c` (2026-12-09) Menos colunas e indicadores no celular em Projeção e Ganhos
- `7676649` (2026-12-09) Botões de ação ocupam a largura toda no celular
- `9270a36` (2026-12-09) Páginas próprias para operações, ganhos e projeção; cotação com logo e nome
- `fa6fb58` (2026-12-10) Operações e ganhos numa única página
- `f9db712` (2026-12-09) Cabeçalho com subtítulo nos cards, logo na navbar e rodapé com autor

## Identidade visual

- `fa14d0c` (2026-12-09) Ícones em títulos de seções, KPIs, abas e botões
- `2ac41c8` (2026-12-09) Barra de rolagem customizada em verde da marca
- `94de454` (2026-12-09) Paleta segura para daltonismo e tokens de ganho e perda por modo
- `2b3695e` (2026-12-09) Fonte Fira Code, ícone RP e título da aba
