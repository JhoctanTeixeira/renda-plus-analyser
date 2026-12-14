# Changelog

Registro das mudanças mais recentes da branch `develop`, da mais nova para a mais antiga. Cada linha traz o hash do commit.

## Alterações ainda não commitadas

Estas mudanças estão na árvore de trabalho, sem commit, aguardando autorização:

- Gráfico: botão de recolher a legenda, no fim das linhas, com a quantidade de linhas ao lado (ex.: "3"); recolhida, a legenda some e o botão vira "Mostrar legendas". O estado vale só para a sessão.
- Gráfico: a legenda alinha as ações de cada linha numa coluna no celular, e no desktop fica compacta; o nome e os valores quebram dentro da linha, sem empurrar as ações.
- Gráfico: o volume saiu do cabeçalho e aparece como rótulo no fim do eixo de preço, na faixa do volume (ex.: "23,0 mi"), e os rótulos de preço do eixo voltaram a usar vírgula decimal.
- Gráfico: as ações de cada linha da legenda (ocultar, parâmetros e remover) têm o mesmo estilo, sem cor de perigo na lixeira, e ganham uma borda fina ao passar o mouse.
- Gráfico: as duas bandas de Bollinger usam as mesmas linhas da legenda, cada uma com as próprias ações (ocultar, parâmetros e remover), que aparecem só ao passar o mouse; o painel de período e desvios perdeu a seção de cores, que agora fica só nas bolinhas das linhas
- Gráfico: cada indicador ligado vira uma linha na legenda, com cor, nome e parâmetros (ex.: "SMA 20"), valor e três ações: ocultar (sem desligar, continua contando no limite), parâmetros (engrenagem, com "Restaurar padrão") e remover (lixeira); os parâmetros editados passam a valer no cálculo e ficam salvos no navegador
- Gráfico: a legenda de bandas mostra também a banda de 1 desvio ("BB 20 SMA close 1"), acima da de 2 desvios, quando ela está ligada
- Gráfico: o modal **Indicadores** mostra a cor de cada linha ligada (bolinha ao lado do nome) e lista as camadas ligadas em **Ligados**, como a banda de 1 desvio
- Gráfico: o modal **Indicadores** ganhou barra lateral (Ligados, categorias e Camadas do gráfico) e busca no topo; as camadas (bandas, faixa até vencimento, 52 semanas, média de 50 e vencimento) saíram do menu do gráfico e passaram para esse modal
- Gráfico: cada linha de indicador tem uma bolinha de cor na legenda, com cores prontas e seletor livre; a cor fica salva no navegador. A cor do RSI sai do painel de parâmetros e passa a ser escolhida na legenda
- Página inicial (`/`) com gráfico, simulador e calculadora; menu com Guia PUT, Home, Operações, Opções e Patrimônio
- Nova página **Opções** (`/opcoes`) com as opções importadas da planilha, com busca, filtros e ordenação
- Guia da PUT coberta em página própria (`/guia`), sempre aberto
- Simulador: visão escondida até a escolha (2D, 3D ou Basket), com aviso; moldura única; controles de data (passagem do tempo) e de volatilidade
- Cesta: opções em acordeão, com seletor de opção importada que preenche os campos
- Explicações: ícone de informação no cabeçalho de cada cartão, com diálogo; ícone em cada parágrafo
- Dica do gráfico com data, cotação de referência, variação e resultado
- Planilha importada na página Opções, sem texto de contagem; só erros aparecem
- Token da brapi removido da interface
- Regras de espaçamento, distribuição e responsividade no `CLAUDE.md`

## Simulador e planilha da B3

- Nova visão **Preço × vol.** no simulador: gráfico do resultado por preço, com três volatilidades no vencimento e uma curva de hoje; o seletor de visão ocupa a largura toda e mostra a visão escolhida, inclusive no celular, onde mostra só os ícones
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
