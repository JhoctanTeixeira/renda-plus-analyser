# Renda Plus Analyser

Ferramenta pessoal para acompanhar operações com opções da B3 (PUT vendida com garantia na renda fixa) e calcular o retorno com juros da Renda Plus. Front-end apenas, sem servidor: os dados digitados ficam no `localStorage` deste navegador.

Idioma da interface, comentários e documentação: **português (pt-BR)**. Nomes no código (arquivos, componentes, funções, props, variáveis, rotas) podem ficar em português ou em inglês, como já está no projeto (mesma regra da LaKaza). Só o texto visível ao usuário fica em português. Textos longos com acentos corretos.

Padrões de engenharia: o código segue **SOLID** e **clean code**. Ver a seção "Princípios de código".

## Stack

O código fica em `app/` (Vite + React 19 + TypeScript).

- **Chakra UI v3**: sistema principal de componentes (`Box`, `Flex`, `Grid`, `Stack`, `Button`, `Input`, `Heading`, `Text`).
- **next-themes**: guarda e aplica o modo claro e escuro (classe `dark` ou `light` no `<html>`), como o Chakra v3 recomenda.
- **Rotas (react-router)**: a Home (`/`) reúne gráfico, simulador e calculadora. Cada outra página tem rota própria: Guia PUT (`/guia`), Operações com ganhos (`/operacoes`), Opções importadas (`/opcoes`), Grade de opções (`/grade`) e Patrimônio (`/projecao`). O menu mostra só páginas; seções como Simulador, Calculadora e Ganhos não têm item próprio. O Netlify manda todo endereço para o `index.html` (`netlify.toml`).
- **react-icons**: conjunto Lucide (`react-icons/lu`). Não misturar outros conjuntos.
- **lightweight-charts**: gráfico de candles e bandas.
- **@chakra-ui/charts** (sobre **Recharts** 3): gráficos de linha, como a evolução do patrimônio. Usa `Chart.Root`, `useChart`, `Chart.Legend` e `Chart.Tooltip`, com cores pelos tokens do tema. O gráfico fica dentro de `ResponsiveContainer`.
- **Fira Code** (`@fontsource-variable/fira-code`): fonte única do site, empacotada no projeto.
- **Vitest**: testes das fórmulas em `src/lib`.
- **TanStack Query** (cache das consultas à brapi, em `src/lib/consultasBrapi.ts`) e **TanStack Table v8** (tabelas com ordenação e filtros, como `ImportedOptionsTable`). **oxlint**: lint.

Regra: componente de UI é Chakra. Não criar estilos novos com CSS em arquivo. Não usar Tailwind neste projeto.

## Comandos

Rodar dentro de `app/`:

```bash
npm run dev      # servidor de desenvolvimento
npm run build    # type-check (tsc -b) + build de produção
npm run lint     # oxlint: deve ficar sem avisos
npm run format       # Prettier: formata todo o projeto (configuração em app/.prettierrc.json)
npm run format:check # confere a formatação sem alterar arquivos
npx vitest run   # testes das fórmulas
```

Antes de considerar uma mudança pronta: `npm run build`, `npm run lint` e `npx vitest run` passando, e a tela conferida no navegador para não haver controle ou informação repetida (ver "Controle só em um lugar" e "Informação só uma vez" em Regras de interface).

## Cores e modo

- Dois modos: **escuro** (padrão) e **claro** (fundo off-white, `COR_FUNDO.claro`). A troca fica no cabeçalho e é lembrada no navegador pelo `next-themes` (`src/providers/ColorModeProvider`, chave `renda-plus-tema`).
- Os tokens do Chakra (`fg`, `fg.muted`, `bg.muted`, `green.fg`, `red.fg`) já trocam de cor com o modo. Usar sempre eles.
- **Nunca escrever hex solto no componente.** Cores fixas ficam em `src/lib/constants.ts`; o fundo global fica em `src/theme.ts`.
- Gráficos leem o modo com `useColorMode()` (`src/lib/tema/hooks/useColorMode.ts`, que lê o `next-themes`) e usam `COR_GRAFICO[modo]`.
- Cor não é o único sinal: o estado sempre aparece escrito (ex.: "Erro", "Sem exercício").
- Texto sobre fundo com contraste de pelo menos 4,5:1; elementos gráficos com pelo menos 3:1, nos dois modos.
- **Ganho e perda** usam os tokens `ganho` e `perda` (`fg` para texto, `solid` para barras), definidos em `src/theme.ts` por modo. `corDoValor()` já devolve esses tokens. Não usar `green`/`red` para sinalizar valor.
- Paleta segura para daltonismo (Okabe-Ito): azul para ganho e vermelhão para perda. Não usar verde e vermelho como par de sinal. A cor nunca é o único sinal: o valor e o estado sempre aparecem escritos.
- Séries de gráfico usam `COR_SERIES` (`src/lib/constants.ts`), na ordem de uso. Cada cor atende 3:1 nos dois modos.
- Ao escolher uma cor nova, calcular o contraste contra `COR_FUNDO.claro` e `COR_FUNDO.escuro` antes de usar.

## Tipografia

- Fonte única do site: **Fira Code** (monoespaçada), importada em `src/main.tsx` pelo pacote `@fontsource-variable/fira-code`. A família fica no token `fonts` de `src/theme.ts` (`body`, `heading`, `mono`).
- Não carregar outra fonte, nem por link externo, e não escrever `fontFamily` em componente: o texto herda a fonte do tema.
- Tamanho e peso pelos tokens do Chakra (`xs`, `sm`, `md`, `lg`, `xl`; `fontWeight="semibold"`). Não usar `px` nem tamanho fixo em componente.
- Títulos de seção seguem o padrão do `SectionHeader` (caixa alta pequena); subtítulos `size="md"`.
- Fonte monoespaçada: valores numéricos alinham em colunas. Não trocar a fonte de números.
- Textos em português com acentos corretos. Tooltips e legendas usam texto normal (`textTransform="none"`), mesmo dentro de cabeçalho de tabela.
- Contraste do texto segue a regra de cores (4,5:1).

## Layout e padrões

- Cabeçalho de cada cartão com `SectionHeader` (`molecules/`): título principal em caixa alta pequena (`Heading` com `textTransform="uppercase"`, `size` sm no celular e md no desktop) e, logo abaixo, um subtítulo curto em `fg.muted`. O texto do título segue com iniciais maiúsculas (ex.: "Simulador de Opções"); a caixa alta é só de exibição. Subtítulos de blocos internos do cartão continuam `Heading size="md" mb={2}`. Largura máxima de 1440px (já no `Layout`).
- Cartões: `AnchorSection` com `largura="inteira"` (padrão) ou `"metade"` (duas colunas em telas médias ou maiores). Seção sem moldura, que fica direto na página (conteúdo que já se organiza sozinho), usa `semCartao`: sem borda, sombra nem cantos arredondados. Guia PUT, Opções, Operações (tabela e ganhos) e Patrimônio usam `semCartao`; só a Home continua em cartões. Espaçamento interno `gap={5}`. No celular, todo cartão, inclusive o gráfico, fica dentro da margem da página, com espaço igual nas quatro pontas (margem lateral e entre cartões), padding interno `p={3}`, cantos arredondados (`xl`) e brilho verde (token `brilhoVerde`).
- Ordem dentro do cartão: título e subtítulo → `Explanation` recolhida, logo abaixo do título → campos (agrupados) → resultado (`Kpi`, em destaque) → tabelas e gráficos → ações secundárias (ex.: "Limpar campos", ao lado do seletor de visão).
- Campos de formulário: sempre `TextField` (texto) ou `NumberField` (número, com rótulo acima). Número sem rótulo, em tabela ou barra de controles: `NumericInput`. Texto sem rótulo em tabela: `TextInput`. Cor: `ColorPicker` (átomo com o seletor de cor do Chakra). Os dois são texto, formatados ao sair do campo (`formatInput`). **Nunca usar `type="number"`** (mostra "5000" e "13.75" sem formatação).
- **Espaçamento em escala**: só os valores 1, 2, 3, 4 e 5 do Chakra (`gap`, `p`, `m`), sem `px` e sem valores soltos. Papel de cada um:
  - `5`: entre cartões na página no desktop, e entre blocos grandes do cartão;
  - `6`: entre cartões na página no celular (cada cartão tem brilho verde, então precisa de mais espaço);
  - `4`: entre blocos dentro do cartão (título → conteúdo) e entre grupos de campos;
  - `3`: entre campos de uma grade de formulário e dentro de caixas pequenas (`p={3}`);
  - `2`: entre itens de uma linha de botões ou de uma lista, e abaixo de subtítulos de bloco (`mb={2}`);
  - `1`: entre título e subtítulo do cabeçalho (`SectionHeader`) e entre ícone e texto, onde `1.5` também é aceito.
  - Mesmo papel, mesmo valor: se uma tela usa 4 entre campos e outra usa 3, uma delas está errada.
- Ações: principal em `solid`, secundária em `outline`, ambas `size="sm"`.
- **Altura dos controles (padrão único):** todo controle que fica lado a lado numa linha tem a mesma altura, `h="8"` (32 px): seletor (`Select`), botão de cor (`ColorPicker`, 8 × 8), controle segmentado (`SegmentedControl`), campo numérico (`NumericInput`) e botão `size="sm"`. Nenhum controle de linha tem altura própria. Conferir com `getBoundingClientRect` no navegador antes de dar como pronto.
- **Editores de indicador:** diálogo `largura="xl"` (576 px), abas e rótulos em `md`. Painel de cor sem rolagem interna: a área de cor tem `h="32"` e o painel sobe até a tela, sem barra própria.
- **Nome longo em linha de controle:** o nome corta com reticências (`truncate`) e mostra o nome completo na dica (`InfoTooltip`, prop `truncar` do `CheckboxField`). Seletores, botões de cor e segmentos ficam fixos à direita (`flexShrink={0}`) e nunca são cortados.
- **Lista aberta de seletor:** a lista cresce até o maior item (`minW="max-content"`), e há 12 px entre o ícone e o texto de cada opção. Nenhuma opção encosta na borda. Só botões de ícone em linha de tabela usam `xs` e `ghost`.
- Tabelas: `DataTable` de largura total; quando as colunas não cabem, rola na horizontal dentro do cartão (barra sempre visível), nunca corta colunas.
- Blocos de explicação com `Explanation` (molécula), que sempre traz as fontes da seção quando houver.
- Botões de escolha única com `SegmentedControl` (ativo em `solid`, demais em `outline`). Não usar `RadioGroup` direto.
- Campos obrigatórios marcados com `*` no rótulo. Legenda extra na seção é opcional e só entra quando o rótulo não basta.
- Números em R$ com `formatBRL()`, percentuais com `formatPercent()` (de `src/lib/formatacao/numbers.ts`), decimais com vírgula. Entrada aceita "R$ 1.234,56", "1234,56", "1.20" (decimal) e "1.000" (milhar) via `parseBR()`. Quantidades e dias são inteiros: validar com `Number.isInteger`, nunca aceitar decimal. Campos de dinheiro mostram "R$" (`moeda`) e os rótulos não repetem "(R$)". Valores guardados ficam como texto digitado e são lidos com `parseBR()`.
- Placeholders: valor em R$ "R$ 0,00"; percentual "ex.: 14,5"; quantidade "ex.: 1.000"; dias "ex.: 60"; campo opcional que desliga um cálculo, "vazio = sem ..." (ex.: "vazio = sem recompra"). Campo numérico sem R$ usa "0,00" como exemplo.
- Campo vazio não é zero: a fórmula só roda quando os campos obrigatórios têm valor válido. Campos opcionais em branco desligam só o cálculo que dependem deles.

## Estrutura

```
app/src/
  components/
    atoms/              blocos mínimos sem regra de negócio. Cada um em sua pasta: Nome/Nome.tsx e Nome/types/Nome.types.ts
    molecules/          pequenos grupos sem estado de negócio. Cada um em sua pasta, com types/ como os atoms
    organisms/          seções com estado e dados. Cada uma em sua pasta, e pode ter, na própria pasta:
                          hooks/    lógica de tela (ex.: Simulator/hooks/useSimulador.ts)
                          types/    props, tipos e constantes de texto (ex.: Simulator/types/Simulator.types.ts)
                          schema/   regras de formulário: validação dos campos (ex.: ReturnCalculator/schema/entradasValidas.ts)
                          utils/    funções puras usadas só por esse componente
    templates/          Layout/, cada um em sua pasta, com types/, hooks/ e utils/ quando tiver
    providers/          estado global, cada provedor em sua pasta: MarketProvider/ (mercado), ColorModeProvider/ (modo claro e escuro) e SimulatorValuesProvider/ (valores compartilhados entre simulador e calculadora), com types/, hooks/ e utils/ quando tiver

  pages/                uma página por rota, só monta as seções. As que não são a Home carregam sob demanda (`lazy`)
  lib/                  regras de negócio puras e testáveis, organizadas por assunto. Cada assunto pode ter hooks/
                        (hooks daquele assunto): financas/ (fórmulas de opções, carteira, cenários, ganhos),
                        simulador/ (simulador, curvas, strikes, vencimentos, cesta), graficos/ (Bollinger, janelas,
                        marcadores), mercado/ (brapi, quote, selic, contexto e hook de mercado), planilha/ (CSV e
                        planilha de opções), datas/ (dias úteis e relógio), tema/ (modo claro e escuro),
                        persistencia/ (estado salvo no navegador), navegacao/, formatacao/ (números em R$ e %), http/ (cliente HTTP genérico)
                        e constants.ts, compartilhado
  theme.ts              tema do Chakra (fundo global nos dois modos)
```

Tipos, hooks, validação e utilitários de um componente ficam na pasta dele, como `types/`, `hooks/`, `schema/` e `utils/`. Só o que é usado por toda a aplicação fica em `src/lib`, dentro do assunto a que pertence. Pastas que não têm conteúdo não são criadas.

Regra de classificação: se só tem um elemento visual, é átomo. Se combina átomos sem estado de negócio, é molécula. Se tem estado, dados ou comportamento de página, é organismo. Páginas não contêm JSX de UI reutilizável.


## Componentes do Chakra

**Componentes do Chakra primeiro.** Todo controle usa o componente do Chakra que existe para ele (ex.: `ColorPicker` para cor, `Slider`, `Combobox`, `Select`, `Switch`, `Tabs`). Não criar controle próprio, nem usar elemento nativo (`<input type="color">`, `<input type="date">`, `<select>`) quando o Chakra tem o equivalente. O componente do Chakra fica encapsulado num átomo.

Compostos com `.Root` (ex.: `NativeSelect.Root`, `Field.Root`, `Table.Root`) **não aparecem direto em página ou organismo**. Ficam encapsulados em átomos (`Select`, `DataTable`, `TextField`, `TextList`, `TextListItem`, `ModalDialog`, `Disclosure`). Tabelas dentro de átomos podem usar `Table.Header`, `Table.Row`, `Table.Cell` etc.

## Princípios de código

- **SOLID**: cada componente e função tem uma responsabilidade. Componente de UI recebe dados e callbacks por props e não busca nem calcula dados de negócio. Regra de negócio fica em `src/lib`, testável sem React. Quem usa um componente depende da interface dele (props), não da implementação.
- **Clean code**: nomes que dizem o que a coisa é (`resultadoOperacao`, não `r`); funções pequenas, com um nível de abstração; sem código morto, sem comentário que repete o código; sem duplicação, mas também sem abstração antes da segunda ocorrência; retorno antecipado em vez de aninhamento profundo.
- **Distribuição e responsividade**: os elementos de uma linha se agrupam do mesmo lado e alinhados pelo topo (`align="flex-start"` ou `"center"` em linhas de botões), nunca encostados no fundo do bloco. Não deixar vão grande no meio: quem ocupa a largura é o conteúdo, não um texto `flex="1"` empurrando outro grupo para a outra ponta. Grupos de campos (rótulo acima) ficam com rótulos na mesma altura. Abaixo de `md`, campos curtos (botões de escolha e campos numéricos) ficam em grupos de dois ou três, lado a lado, sem ocupar a largura toda; a grade alinha os campos pela base (`alignItems="end"`), porque rótulos com duas linhas empurram o campo para baixo. Só campos longos (datas, listas) ocupam a largura toda. Acima de `md`, dois ou três grupos lado a lado, nunca um elemento sozinho numa linha. Em telas largas, o conteúdo não cresce sem limite: respeita a largura máxima da página.
- **Responsividade no celular (regra obrigatória)**: toda tela é conferida em 390 px de largura antes de dar como pronta. Em telas pequenas:
  - Nada fica sobre outro conteúdo: botões e legendas em posição absoluta só valem a partir de `md`; abaixo disso entram no fluxo normal, na linha que faz sentido (ex.: os ícones de um gráfico vão para a linha de períodos). Exceção pedida pelo usuário: o cabeçalho do gráfico (cotação, bandas e opções) fica sobreposto ao gráfico em qualquer largura, sem bloco separado acima dele.
  - Controles que aparecem só com o mouse (hover) também ficam visíveis no toque: em telas pequenas não há hover, então a opacidade volta a 1.
  - Textos longos quebram para a linha de baixo (`flexWrap`) em vez de cortar o que vem ao lado; nomes cortados mantêm o texto completo no título ou no diálogo.
  - Grupos de botões se distribuem com `justify="space-between"` ou quebram para a linha de baixo; nunca ficam soltos no meio de outra linha.
  - Áreas de toque têm pelo menos o tamanho `xs` do Chakra, com espaço entre si.
  - Largura: use `base`/`md` nas props que mudam, e evite largura fixa em pixels que estoure 390 px.
- **Sem redundância na tela**: uma informação aparece uma vez só. Título que repete campo, rótulo que repete o valor, texto que repete outro: sai. Remover redundância faz parte de qualquer mudança de interface.
- Ao tocar em código existente, a mudança fica no escopo pedido. Refatoração ampla vira tarefa separada.

## Hooks, tipos e utilitários

Padrões de arquitetura para lógica de tela e de dados, válidos para qualquer nova tela ou organismo:
- **Hook de tela só orquestra.** O hook junta estado e chama funções puras de `src/lib`. Regra de cálculo, filtro, ordenação ou texto não fica dentro do hook nem do componente, e sim numa função de `lib` com teste.
- **Hook global de contexto** fica em `src/lib/use<Nome>.ts` e só lê o contexto (ex.: `useMercado`). O provedor fica em `providers/`.
- **Nome de hook**: começa com `use`, em camelCase, e cada arquivo exporta um hook.
- **Efeito não atualiza estado de forma síncrona.** O valor inicial vem de `useState(() => ...)`. Atualização vem de evento ou de callback de navegador (ex.: `scroll`, `IntersectionObserver`).
- **Data e hora**: não chamar `new Date()` no corpo da renderização. Guardar no estado (`useState(() => new Date())`) ou passar por parâmetro.
- **Dependência de efeito completa**: não omitir dependências. Quando o setter muda a cada render, guardar em `useRef` e atualizar num efeito separado.
- **Tipos por componente**: cada componente com tipos próprios tem `<Pasta>/types/<Nome>.types.ts`, com as props (`<Nome>Props`) e os tipos internos. Constantes de texto (ajuda, descrições) desse componente também ficam nesse arquivo de tipos. O mesmo vale para os hooks da pasta `hooks/`: tipos e constantes do hook (ex.: estado inicial) ficam em `<Pasta>/types/use<Nome>.types.ts`, e o hook importa de lá. O componente importa de `./types/<Nome>.types`. Tipos de domínio compartilhados continuam em `lib`, junto da regra que os usa.
- **Utilitários**: formatação usada em toda a aplicação fica em `src/lib/formatacao/` (`numbers`) e `src/lib/datas/` (`relogio`). Função usada só por um componente fica em `<Pasta>/utils/<nome>.ts`.
- **Schema (regras de formulário)**: validação dos campos de um formulário fica em `<Pasta>/schema/`, como função pura, com teste ao lado. O componente só chama a função. Tipos dos campos ficam em `types/`.
- **Lint sem avisos**: um aviso de regra do React é sinal de problema real.

## Convenções de código

- TypeScript estrito. Imports só de tipo com `import type` (ou `type` inline), por causa do `verbatimModuleSyntax`.
- Componentes como `const Nome = () => { ... }` e exportação nomeada no fim do arquivo (`export { Nome }`). **Não usar `export default`** em componentes.
- Um componente por arquivo, com o mesmo nome do arquivo. Não exportar função e componente no mesmo arquivo de componente.
- Lógica de negócio (fórmulas, formatação, busca de dados) fica em `src/lib`, fora dos componentes. Toda fórmula nova em `src/lib` ganha teste em `*.test.ts`.
- Hooks com `use` em camelCase. Hooks de um assunto ficam em `lib/<assunto>/hooks/`, e os de uma tela em `components/organisms/<Nome>/hooks/`. Constantes de valor fixo em UPPER_SNAKE.
- Nomes de props podem ficar em português ou inglês, como já está no projeto (`label`, `valor`, `titulo`). Rótulos visíveis continuam em português, no texto da interface.
- **Nomes de componente**: PascalCase, com o mesmo nome do arquivo.
- **Constantes**: valor fixo em UPPER_SNAKE (`INITIAL_STATE`, `DESCRICAO_DA_TABELA`). Constantes de chave do navegador começam com `CHAVE_` (`CHAVE_TAXA_BASE`, `CHAVE_OPERACOES`, `CHAVE_PROJECAO`).
- **Chaves do navegador**: chaves novas com prefixo `renda-plus-` e sufixo de versão (`-v1`). Chaves existentes são mantidas, para não perder dados salvos. Para guardar estado novo, usar `usePersistido`.
- Páginas que não são a inicial carregam com `lazy` e `Suspense`. Gráficos e simulador da Home também carregam sob demanda.
- Formulários: os campos do simulador são controles ligados ao estado, sem `<form>` nem envio. O resultado é recalculado a cada mudança.
- Estado salvo no navegador: usar `usePersistido(chave, padrao)` (`src/lib/usePersistido.ts`), não `localStorage` direto nos componentes. Chaves existentes devem ser mantidas para não perder dados.
- Efeitos do React não chamam `setState` de forma síncrona (o lint avisa). Carga inicial de dados é adiada ou feita por evento.
- Sem `console.log` esquecido no código entregue.

## Dados e fontes

- Cotações e histórico: API da brapi (`src/lib/brapi.ts`), sem token. O histórico só é pedido depois que a cotação termina (a brapi responde 429 a requisições juntas). Desde que a barra de mercado saiu da Home, erros de consulta não têm aviso próprio na página.
- Selic: a série 432 do Banco Central (`src/lib/mercado/selic.ts`, consulta por intervalo de 365 dias até hoje) define a taxa de juros inicial, mostrada no topo, ao lado do ticker (só leitura) e nos campos de taxa das seções (calculadora e projeção). A barra mostra a data do último ajuste ("vigente desde"). Não usa datas futuras (reuniões já publicadas). A taxa é uma só para a página: digitar outra taxa em qualquer seção a altera em todas, e fica salva em `renda-plus-taxa-base-v1`; campo vazio volta a seguir a Selic. Se a consulta falhar, a taxa começa em 13,75.
- Referências (Banco Central, B3 Bora Investir) ficam como links no próprio `Explanation` de cada seção.
- Valor de referência no código (ex.: `TAXA_JUROS_REFERENCIA`) é uma constante escrita à mão. Quando mudar, atualizar a constante e a documentação.
- **Não inventar dados de mercado, números de operações ou taxas.** Valores de exemplo só entram como dados iniciais explicitados (ex.: `INICIAIS` em `operacoes.ts`) e ficam documentados.
- Conteúdo educacional. Não dar recomendação de investimento. O aviso fica no rodapé do `Layout`. O topo do site mostra ticker, preço e variação (`FaixaCotacao`), que pisca quando o preço muda.

## Testes

- Fórmulas (calculadora, Black-Scholes, Bollinger, operações, projeção, candles) têm teste. Ao mudar uma fórmula, o teste muda junto e precisa continuar passando.
- Mudança de interface é conferida no navegador (`npm run dev`) antes de dar como pronta, principalmente gráficos e tabelas.
- Lógica de tela (cesta, curvas, cenários, ganhos, cálculo de dias e de datas) tem teste em `lib`. Testes de componente com Testing Library ficam com `// @vitest-environment jsdom` no topo do arquivo.

## Regras de interface recorrentes

Pedidos que se repetiram ao longo do trabalho e viram regra:

- **Dicas ao passar o mouse**: toda dica de botão, ícone ou item (nome de uma ação, rótulo de um ícone) usa o tooltip do Chakra: o átomo `InfoTooltip` (sem sublinhado para botões e ícones), ou `Tooltip.Root` quando o gatilho já é de outro componente do Chakra, como o `Menu`. Não usar o atributo `title` do HTML para dica visível. O nome acessível continua em `aria-label`. Os tooltips de dados dos gráficos (Recharts e lightweight-charts) ficam como estão.
- **Ajuda de campo**: explicação curta de um campo (ex.: o que acontece quando ele fica vazio) vai na prop `ajuda` do `NumberField`, que mostra um ícone de informação ao lado do rótulo com tooltip. Não fica como texto visível embaixo do campo.
- **Explicações**: todo cartão com explicação mostra um ícone de informação (`Explanation`) no canto direito do cabeçalho (`SectionHeader`), ao lado do título. O conteúdo abre num diálogo do Chakra, com o nome do cartão no título (ex.: "Entenda: Gráfico"). Não usar bloco recolhível para explicação. Cada parágrafo de explicação tem um ícone à esquerda (`ExplanationItem`), quando o ícone ajuda a entender o assunto.
- **Acordeões e ações**: o botão que abre e fecha não contém outros botões. Ação de um item (ex.: remover) fica ao lado do acordeão, com ícone e nome acessível. Itens repetidos têm título curto e claro (ex.: "Opção 1"), não um resumo que repete os campos.
- **Textos para leigos**: português simples, sem jargão solto. Termo novo que não seja óbvio ganha uma explicação. Trocar "perna" por "opção" nos textos da cesta.
- **Destaque**: áreas de destaque (gráficos de simulação, indicadores principais) usam borda `pastelGreen.solid` com o token `bg.subtle` por fora. Uma moldura só envolve um conjunto de controles e gráfico: não criar molduras separadas dentro dela.
- **Gráficos do simulador**: o gráfico só aparece depois que a visão (2D ou Trava) é escolhida, com um aviso no lugar. Os campos de posição ficam visíveis o tempo todo.
- **Controles de tempo e volatilidade**: "Passagem do tempo" tem controle de data entre a data inicial (último negócio da opção importada, ou hoje) e o vencimento; "Variação da volatilidade" tem controle de volatilidade em percentual. O gráfico muda conforme o controle.
- **Cores configuráveis**: toda linha de indicador, camada ou série de comparação do gráfico (inclusive as novas) tem cor escolhível em dois lugares: na lista de camadas ou indicadores do modal (`cores`) e no botão de configuração da linha na legenda, que abre o editor de cores. A cor padrão fica em `CORES_DAS_LINHAS_PADRAO` (ou `PALETA_INDICADORES`), e a cor escolhida é salva. Série sem essa opção não está pronta.
- **Números que mudam**: valor recalculado em tabela pisca uma vez em verde (`CelulaPiscante`, que não pisca na primeira exibição). Resultados em destaque (`Kpi` com `numero`) contam até o novo valor. Números em tabela alinham à direita, e variações têm sinal "+" quando positivas (`comSinal`). Máximo e mínimo de uma coluna são marcados com "máx." e "mín." (`extremosDaLista`). Os três efeitos respeitam "reduzir movimento".
- **Valores de exemplo**: exemplos iniciais devem ser realistas e documentados no código (ex.: a cesta padrão). Campo vazio que zera o resultado precisa ser explicado no diálogo de ajuda do cartão.
- **Menu**: coluna lateral no desktop e barra inferior com ícones no celular (`MenuNavegacao`). Só páginas aparecem no menu. Seções dentro de uma página (ex.: Simulador, Calculadora, Ganhos) não viram item de menu. A página inicial se chama "Home".
- **Informação só uma vez**: não repetir na mesma tela o que já aparece em outro lugar (título que repete campo, contagem que repete a tabela, texto de status que repete o botão).
- **Controle só em um lugar**: antes de criar um botão, um seletor ou um campo, procurar se a mesma ação ou o mesmo valor já existe na tela. Não repetir a mesma ação fora da linha que ela controla (ex.: olho e engrenagem soltos ao lado de uma linha que já tem os próprios), nem o mesmo seletor em dois lugares (ex.: cor no painel e na bolinha da legenda). Quando duas partes da tela têm a mesma estrutura, usar um só componente (ex.: a linha de indicador serve também para as bandas de Bollinger).
- **Ações de linha** (legenda, lista, tabela): as ações da linha, exceto remover (ver "Remover"), têm o mesmo estilo: `variant="ghost"`, cor `fg`, borda de 1px transparente que fica `fg.muted` ao passar o mouse. Elas só aparecem com o mouse sobre a linha (`opacity` `{ base: 1, md: 0 }` com `_groupHover` e `_focusWithin`), porque no celular não há hover. A linha tem `className="group"`.
- **Remover**: botão de remover é só ícone, com `aria-label` e dica no tooltip do Chakra (`InfoTooltip`), sempre visível (não depende de hover) e na cor `perda.fg` (vermelho). Não usar texto junto ao ícone.
- **Valores fictícios**: exemplos com números inventados são marcados como "Exemplo ilustrativo" nas explicações.
- **Interação**: depois de mudar interface, conferir no navegador (captura de tela ou teste com puppeteer) antes de dar por pronto.

## Git e publicação

- **Não commitar sem autorização explícita do usuário.** Deixar as alterações na árvore de trabalho e informar o que mudou; commitar só quando ele pedir ou liberar.
- Quando houver commit autorizado, ele vai na branch `develop`. Não commitar direto na `main`.
- Para publicar: `git checkout main && git merge develop && git push origin main`, e depois atualizar a `develop` com a `main`.
- Não commitar `.env`, tokens nem `node_modules/` ou `dist/` (já ignorados em `app/.gitignore`).
- Mensagens de commit em português, com as linhas de atribuição pedidas pelo ambiente.

## README

O `README.md` da raiz é o documento de referência. Atualizar a cada entrega que mude algo que ele descreve: seções, rotas, comandos, fórmulas, stack, fontes ou próximos passos. Antes de cada commit, conferir:
1. as funcionalidades citadas continuam verdadeiras e nenhuma pendência já resolvida ficou em "Próximos passos";
2. a data em "Última atualização" é a do commit;
3. nenhum número, taxa ou dado de empresa foi escrito sem fonte.

O `app/README.md` é o template do Vite e não precisa ser mantido.

## Documentação técnica

A pasta `docs/` documenta arquitetura, cálculos, dados e desenvolvimento. Ao entregar uma mudança, atualizar o documento afetado e a data de "Última atualização" dele. O índice e a regra de manutenção estão em `docs/README.md`.

## Pendências conhecidas

1. **Paleta de marca**: provisória em azul-petróleo (token `pastelGreen`, nome mantido, em `src/theme.ts`), usada em botões principais, seleção, bordas dos cartões e destaques. Os demais tons são os padrões do Chakra. Trocar a paleta muda só `theme.ts`.
2. **Aviso legal** no rodapé (texto a definir).
3. **Testes de interface**: há um teste de componente (`Explanation`) com Testing Library. Falta cobrir os fluxos principais do simulador e do topo.
4. **Verificação visual** de gráficos e tabelas no navegador.
5. **Simulador:** os campos de posição não são restaurados ao abrir a página (decisão de origem; revisar se for útil).
6. **SOLID e clean code**: já separados em `lib` e hooks o simulador, a cesta, as curvas, os cenários, os ganhos, a projeção, a tabela de opções importadas, a calculadora e o gráfico (relógio e tela cheia). Falta separar a lógica de `BollingerChart` (ciclo de vida do gráfico) e de `PutGuide`, e os tipos e constantes que ainda declaram tipos em `lib`.
7. **Projeção:** a soma das taxas (operação e SELIC) não é composta, por decisão registrada em `docs/calculos.md`. Mudar isso muda os números e exige definir cada coluna.
