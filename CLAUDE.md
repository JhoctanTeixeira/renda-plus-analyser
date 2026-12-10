# Renda Plus Analyser

Ferramenta pessoal para acompanhar operações com opções da B3 (PUT vendida com garantia na renda fixa) e calcular o retorno com juros da Renda Plus. Front-end apenas, sem servidor: os dados digitados ficam no `localStorage` deste navegador.

Idioma da interface, comentários e documentação: **português (pt-BR)**. Código (arquivos, componentes, funções, props, variáveis, rotas): **inglês**, sem exceção, inclusive nomes de componentes. Só o texto visível ao usuário fica em português. Textos longos com acentos corretos.

Padrões de engenharia: o código segue **SOLID** e **clean code**. Ver a seção "Princípios de código".

## Stack

O código fica em `app/` (Vite + React 19 + TypeScript).

- **Chakra UI v3**: sistema principal de componentes (`Box`, `Flex`, `Grid`, `Stack`, `Button`, `Input`, `Heading`, `Text`).
- **Rotas (react-router)**: a Home (`/`) reúne barra de mercado, gráfico, simulador e calculadora. Cada outra página tem rota própria: Guia PUT (`/guia`), Operações com ganhos (`/operacoes`), Opções importadas (`/opcoes`) e Patrimônio (`/projecao`). O menu mostra só páginas; seções como Simulador, Calculadora e Ganhos não têm item próprio. O Netlify manda todo endereço para o `index.html` (`netlify.toml`).
- **react-icons**: conjunto Lucide (`react-icons/lu`). Não misturar outros conjuntos.
- **lightweight-charts**: gráfico de candles e bandas. **plotly.js-dist-min**: superfície 3D, carregado sob demanda (`import()`).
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
npx vitest run   # testes das fórmulas
```

Antes de considerar uma mudança pronta: `npm run build`, `npm run lint` e `npx vitest run` passando.

## Cores e modo

- Dois modos: **escuro** (padrão) e **claro** (fundo off-white, `COR_FUNDO.claro`). A troca fica no cabeçalho e é lembrada no navegador (`src/lib/modo.ts`).
- Os tokens do Chakra (`fg`, `fg.muted`, `bg.muted`, `green.fg`, `red.fg`) já trocam de cor com o modo. Usar sempre eles.
- **Nunca escrever hex solto no componente.** Cores fixas ficam em `src/lib/constants.ts`; o fundo global fica em `src/theme.ts`.
- Gráficos leem o modo com `useModo()` e usam `COR_GRAFICO[modo]`.
- Cor não é o único sinal: o estado sempre aparece escrito (ex.: "Erro", "Sem exercício").
- Texto sobre fundo com contraste de pelo menos 4,5:1; elementos gráficos com pelo menos 3:1, nos dois modos.
- **Ganho e perda** usam os tokens `ganho` e `perda` (`fg` para texto, `solid` para barras), definidos em `src/theme.ts` por modo. `corDoValor()` já devolve esses tokens. Não usar `green`/`red` para sinalizar valor.
- Paleta segura para daltonismo (Okabe-Ito): azul para ganho e vermelhão para perda. Não usar verde e vermelho como par de sinal. A cor nunca é o único sinal: o valor e o estado sempre aparecem escritos.
- Séries de gráfico usam `COR_SERIES` (`src/lib/constants.ts`), na ordem de uso. Cada cor atende 3:1 nos dois modos. Gráfico 3D usa escala `Viridis`, não `Jet`.
- Ao escolher uma cor nova, calcular o contraste contra `COR_FUNDO.claro` e `COR_FUNDO.escuro` antes de usar.

## Tipografia

- Fonte única do site: **Fira Code** (monoespaçada), importada em `src/main.tsx` pelo pacote `@fontsource-variable/fira-code`. A família fica no token `fonts` de `src/theme.ts` (`body`, `heading`, `mono`).
- Não carregar outra fonte, nem por link externo, e não escrever `fontFamily` em componente: o texto herda a fonte do tema.
- Tamanho e peso pelos tokens do Chakra (`xs`, `sm`, `md`, `lg`, `xl`; `fontWeight="semibold"`). Não usar `px` nem tamanho fixo em componente.
- Títulos de seção seguem o padrão de Layout (`Heading size="lg"`); subtítulos `size="md"`.
- Fonte monoespaçada: valores numéricos alinham em colunas. Não trocar a fonte de números.
- Textos em português com acentos corretos. Tooltips e legendas usam texto normal (`textTransform="none"`), mesmo dentro de cabeçalho de tabela.
- Contraste do texto segue a regra de cores (4,5:1).

## Layout e padrões

- Cabeçalho de cada cartão com `SectionHeader` (`molecules/`): título principal em `Heading size="lg"` e, logo abaixo, um subtítulo curto em `fg.muted`. Títulos compostos com iniciais maiúsculas (ex.: "Simulador de Opções"). Subtítulos de blocos internos do cartão continuam `Heading size="md" mb={2}`. Largura máxima de 1440px (já no `Layout`).
- Cartões: `AnchorSection` com `largura="inteira"` (padrão) ou `"metade"` (duas colunas em telas médias ou maiores). Espaçamento interno `gap={5}`.
- Ordem dentro do cartão: título e subtítulo → `Explanation` recolhida, logo abaixo do título → campos (agrupados) → resultado (`Kpi`, em destaque) → tabelas e gráficos → ações secundárias (ex.: "Limpar campos", ao lado do seletor de visão).
- Campos de formulário: sempre `TextField` (texto) ou `NumberField` (número, com rótulo acima). Número sem rótulo, em tabela ou barra de controles: `NumericInput`. Os dois são texto, formatados ao sair do campo (`formatInput`). **Nunca usar `type="number"`** (mostra "5000" e "13.75" sem formatação).
- **Espaçamento em escala**: só os valores 1, 2, 3, 4 e 5 do Chakra (`gap`, `p`, `m`), sem `px` e sem valores soltos. Papel de cada um:
  - `5`: entre cartões na página e entre blocos grandes do cartão;
  - `4`: entre blocos dentro do cartão (título → conteúdo) e entre grupos de campos;
  - `3`: entre campos de uma grade de formulário e dentro de caixas pequenas (`p={3}`);
  - `2`: entre itens de uma linha de botões ou de uma lista, e abaixo de subtítulos de bloco (`mb={2}`);
  - `1`: entre título e subtítulo do cabeçalho (`SectionHeader`) e entre ícone e texto, onde `1.5` também é aceito.
  - Mesmo papel, mesmo valor: se uma tela usa 4 entre campos e outra usa 3, uma delas está errada.
- Ações: principal em `solid`, secundária em `outline`, ambas `size="sm"`. Só botões de ícone em linha de tabela usam `xs` e `ghost`.
- Tabelas: `DataTable` de largura total, sem rolagem horizontal.
- Blocos de explicação com `Explanation` (molécula), que sempre traz as fontes da seção quando houver.
- Botões de escolha única com `SegmentedControl` (ativo em `solid`, demais em `outline`). Não usar `RadioGroup` direto.
- Campos obrigatórios marcados com `*` no rótulo. Legenda extra na seção é opcional e só entra quando o rótulo não basta.
- Números em R$ com `formatBRL()`, percentuais com `formatPercent()` (de `src/lib/numbers.ts`), decimais com vírgula. Entrada aceita "R$ 1.234,56", "1234,56", "1.20" (decimal) e "1.000" (milhar) via `parseBR()`. Quantidades e dias são inteiros: validar com `Number.isInteger`, nunca aceitar decimal. Campos de dinheiro mostram "R$" (`moeda`) e os rótulos não repetem "(R$)". Valores guardados ficam como texto digitado e são lidos com `parseBR()`.
- Placeholders: valor em R$ "R$ 0,00"; percentual "ex.: 14,5"; quantidade "ex.: 1.000"; dias "ex.: 60"; campo opcional que desliga um cálculo, "vazio = sem ..." (ex.: "vazio = sem recompra"). Campo numérico sem R$ usa "0,00" como exemplo.
- Campo vazio não é zero: a fórmula só roda quando os campos obrigatórios têm valor válido. Campos opcionais em branco desligam só o cálculo que dependem deles.

## Estrutura

```
app/src/
  components/
    atoms/        blocos mínimos sem regra de negócio: TextField, NumberField, Select, DataTable, CheckboxField
    molecules/    pequenos grupos: Explanation, SectionHeader, SegmentedControl, Kpi, ValueBar, LineChart, WealthChart,
                  AnchorSection, Collapsible, MenuLink
    organisms/    seções completas com estado: ReturnCalculator, BollingerChart, Simulator,
                  PositionSimulator, CurvesSimulator, BasketSimulator, Surface3D, OperationsTable,
                  EarningsSummary, WealthProjection, PutGuide
    templates/    Layout (menu com páginas e âncoras, troca de modo, rodapé) e TemaProvider (modo claro/escuro)
  pages/          Home (barra de mercado, gráfico, simulador, calculadora), GuidePage, OperationsPage (operações e ganhos),
                  OptionsPage (opções importadas) e ProjectionPage (patrimônio); cada página só monta os cards.
                  As páginas que não são a Home carregam sob demanda (`lazy`)
  lib/            lógica pura, testável: numbers, calculator, bollinger, brapi, blackScholes,
                  position, simulator, operations, projection, projectionChart, chartWindow,
                  quote, usePersistido, navigation, modo, modoContexto, useModo, constants
  theme.ts        tema do Chakra (fundo global nos dois modos)
  types/          declarações de módulos sem tipagem
```

Regra de classificação: se só tem um elemento visual, é átomo. Se combina átomos sem estado de negócio, é molécula. Se tem estado, dados ou comportamento de página, é organismo. Páginas não contêm JSX de UI reutilizável.

## Componentes do Chakra

Compostos com `.Root` (ex.: `NativeSelect.Root`, `Field.Root`, `Table.Root`) **não aparecem direto em página ou organismo**. Ficam encapsulados em átomos (`Select`, `DataTable`, `TextField`). Tabelas dentro de átomos podem usar `Table.Header`, `Table.Row`, `Table.Cell` etc.

## Princípios de código

- **SOLID**: cada componente e função tem uma responsabilidade. Componente de UI recebe dados e callbacks por props e não busca nem calcula dados de negócio. Regra de negócio fica em `src/lib`, testável sem React. Quem usa um componente depende da interface dele (props), não da implementação.
- **Clean code**: nomes que dizem o que a coisa é (`resultadoOperacao`, não `r`); funções pequenas, com um nível de abstração; sem código morto, sem comentário que repete o código; sem duplicação, mas também sem abstração antes da segunda ocorrência; retorno antecipado em vez de aninhamento profundo.
- **Distribuição e responsividade**: os elementos de uma linha se agrupam do mesmo lado e alinhados pelo topo (`align="flex-start"` ou `"center"` em linhas de botões), nunca encostados no fundo do bloco. Não deixar vão grande no meio: quem ocupa a largura é o conteúdo, não um texto `flex="1"` empurrando outro grupo para a outra ponta. Grupos de campos (rótulo acima) ficam com rótulos na mesma altura. Abaixo de `md` tudo empilha em coluna com largura total; acima, dois ou três grupos lado a lado, nunca um elemento sozinho numa linha. Em telas largas, o conteúdo não cresce sem limite: respeita a largura máxima da página.
- **Sem redundância na tela**: uma informação aparece uma vez só. Título que repete campo, rótulo que repete o valor, texto que repete outro: sai. Remover redundância faz parte de qualquer mudança de interface.
- Ao tocar em código existente, a mudança fica no escopo pedido. Refatoração ampla vira tarefa separada.

## Convenções de código

- TypeScript estrito. Imports só de tipo com `import type` (ou `type` inline), por causa do `verbatimModuleSyntax`.
- Componentes como `const Nome = () => { ... }` e exportação nomeada no fim do arquivo (`export { Nome }`). **Não usar `export default`** em componentes.
- Um componente por arquivo, com o mesmo nome do arquivo. Não exportar função e componente no mesmo arquivo de componente.
- Lógica de negócio (fórmulas, formatação, busca de dados) fica em `src/lib`, fora dos componentes. Toda fórmula nova em `src/lib` ganha teste em `*.test.ts`.
- Hooks com `use` em camelCase. Constantes de valor fixo em UPPER_SNAKE.
- Estado salvo no navegador: usar `usePersistido(chave, padrao)` (`src/lib/usePersistido.ts`), não `localStorage` direto nos componentes. Chaves existentes devem ser mantidas para não perder dados.
- Efeitos do React não chamam `setState` de forma síncrona (o lint avisa). Carga inicial de dados é adiada ou feita por evento.
- Sem `console.log` esquecido no código entregue.

## Dados e fontes

- Cotações e histórico: API da brapi (`src/lib/brapi.ts`). Token é opcional e vem do próprio usuário; nunca gravar token em código.
- Selic e referências: Banco Central do Brasil e B3 Bora Investir. Links ficam no próprio `Explanation` de cada seção.
- **Não inventar dados de mercado, números de operações ou taxas.** Valores de exemplo só entram como dados iniciais explicitados (ex.: `INICIAIS` em `operacoes.ts`) e ficam documentados.
- Conteúdo educacional. Não dar recomendação de investimento. O aviso fica no rodapé do `Layout`.

## Testes

- Fórmulas (calculadora, Black-Scholes, Bollinger, operações, projeção, candles) têm teste. Ao mudar uma fórmula, o teste muda junto e precisa continuar passando.
- Mudança de interface é conferida no navegador (`npm run dev`) antes de dar como pronta, principalmente gráficos e tabelas.

## Regras de interface recorrentes

Pedidos que se repetiram ao longo do trabalho e viram regra:

- **Explicações**: todo cartão com explicação mostra um ícone de informação (`Explanation`) no canto direito do cabeçalho (`SectionHeader`), ao lado do título. O conteúdo abre num diálogo do Chakra, com o nome do cartão no título (ex.: "Entenda: Gráfico"). Não usar bloco recolhível para explicação. Cada parágrafo de explicação tem um ícone à esquerda (`ExplanationItem`), quando o ícone ajuda a entender o assunto.
- **Acordeões e ações**: o botão que abre e fecha não contém outros botões. Ação de um item (ex.: remover) fica ao lado do acordeão, com ícone e nome acessível. Itens repetidos têm título curto e claro (ex.: "Opção 1"), não um resumo que repete os campos.
- **Textos para leigos**: português simples, sem jargão solto. Termo novo que não seja óbvio ganha uma explicação. Trocar "perna" por "opção" nos textos da cesta.
- **Destaque**: áreas de destaque (gráficos de simulação, indicadores principais) usam borda `pastelGreen.solid` com o token `bg.subtle` por fora. Uma moldura só envolve um conjunto de controles e gráfico: não criar molduras separadas dentro dela.
- **Gráficos do simulador**: o gráfico só aparece depois que a visão (2D, 3D ou Basket) é escolhida, com um aviso no lugar. Os campos de posição ficam visíveis o tempo todo.
- **Controles de tempo e volatilidade**: "Passagem do tempo" tem controle de data entre a data inicial (último negócio da opção importada, ou hoje) e o vencimento; "Variação da volatilidade" tem controle de volatilidade em percentual. O gráfico muda conforme o controle.
- **Valores de exemplo**: exemplos iniciais devem ser realistas e documentados no código (ex.: a cesta padrão). Campo vazio que zera o resultado precisa ser explicado no diálogo de ajuda do cartão.
- **Menu**: só páginas aparecem no menu. Seções dentro de uma página (ex.: Simulador, Calculadora, Ganhos) não viram item de menu. A página inicial se chama "Home".
- **Informação só uma vez**: não repetir na mesma tela o que já aparece em outro lugar (título que repete campo, contagem que repete a tabela, texto de status que repete o botão).
- **Remover**: botão de remover é só ícone, vermelho, com contorno (`IconButton` `variant="outline"` `colorPalette="red"`), com `aria-label` e `title`. Não usar texto junto ao ícone.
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

1. **Paleta de marca**: provisória em verde pastel (`pastelGreen` em `src/theme.ts`), usada em botões principais, seleção, bordas dos cartões e destaques. Os demais tons são os padrões do Chakra. Trocar a paleta muda só `theme.ts`.
2. **Aviso legal** no rodapé (texto a definir).
3. **Testes de interface** (hoje só as fórmulas e a lógica são testadas).
4. **Verificação visual** de gráficos, tabelas e 3D no navegador.
5. **Simulador:** os campos de posição não são restaurados ao abrir a página (decisão de origem; revisar se for útil).
6. **Nomes em português restantes:** a família `modo` (`modo.ts`, `useModo`, `modoContexto`, `MODO_PADRAO`, `CHAVE_MODO`) e as variáveis e props de componentes (`rotulo`, `valor`, `fontes`, `titulo`, `aberto`, `destaque`, `marcado`, `visao`, `estado`...). Renomear em mudança separada, porque esses nomes se misturam com textos da interface.
7. **SOLID e clean code no código antigo:** feito em `BollingerChart`, `WealthProjection` e `Simulator` (cotação em `lib/quote.ts`). Falta revisar `PositionSimulator`, `CurvesSimulator`, `BasketSimulator`, `OperationsTable`, `EarningsSummary` e `lib/simulator.ts`.
