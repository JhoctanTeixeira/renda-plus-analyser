# Changelog

Registro das mudanças mais recentes da branch `develop`, da mais nova para a mais antiga. Cada linha traz o hash do commit.

## Alterações ainda não commitadas

Estas mudanças estão na árvore de trabalho, sem commit, aguardando autorização:

- Rodapé: faixa compacta (desktop: uma linha com nome, aviso e links; celular: empilhado). Sai o bloco "Autor", que repetia o nome do copyright. Altura caiu de 313 para 131 px no desktop e de 413 para 231 px no celular.
- Legenda: o olho da linha Vol volta a ocultar o volume; antes, a ocultação era descartada e o volume reaparecia.
- Parâmetros: o período e os desvios das bandas de Bollinger e os parâmetros de cada indicador saem do painel flutuante e de popovers de aplicação imediata; agora abrem num único editor em diálogo, com abas Entradas e Estilo, Padrões, Cancelar e Ok, no mesmo padrão do editor de volume. Na aba Estilo, cada linha da legenda (bandas, média, banda de 1 desvio e as linhas de cada indicador) pode mudar de cor. Só o Ok aplica as mudanças.
- Legenda: o Vol mostra o volume da última barra sem precisar passar o mouse (no gráfico diário, usa o volume do dia da cotação quando a barra de hoje não tem volume); as linhas da legenda ficaram mais juntas.
- Gráfico: a linha **Vol** fica no topo da legenda, junto das outras, com o volume da barra apontada e as ações de ocultar, editar e remover; o volume sai do modal de camadas e é religado pelo editor.
- Legenda: os valores voltam a ter a cor da sua linha (banda, média, banda de 1 desvio e volume).
- Gráfico: o editor do volume (engrenagem da linha Vol) tem as abas Entradas (comprimento da média e cor pela barra anterior), Estilo (cores de alta e de baixa) e Visibilidade (volume e média de volume), com Padrões, Cancelar e Ok.
- Gráfico: o seletor de cor saiu da legenda; as cores de cada linha ficam no modal **Indicadores**.
- Gráfico: o contador do botão de recolher aparece só com a legenda recolhida; expandida, o botão mostra só a seta.
- Gráfico: espaço entre as linhas da legenda reduzido.
- Gráfico: o volume no eixo de preço usa uma letra só, como 20,9M ou 850K.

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
