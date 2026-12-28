# 🏗️ Arquitetura técnica

Última atualização: 2026-12-28

## 🧭 Visão geral

Aplicação somente de front-end, sem servidor. Os dados digitados ficam no navegador. A cotação e o histórico vêm da API pública da [brapi](https://brapi.dev), e a Selic meta e o dólar PTAX vêm da API de dados abertos do [Banco Central](https://dadosabertos.bcb.gov.br) (séries 432 e 1), a Selic define a taxa base da barra de mercado e o dólar aparece só para consulta.

```mermaid
flowchart LR
    U(["👤 Usuário"]):::user --> APP["⚛️ React 19 + Vite"]:::app
    APP --> STORE[("💾 localStorage / sessionStorage")]:::store
    APP --> BRAPI["📡 brapi.dev<br/>cotação e histórico"]:::ext
    APP --> XLS["📄 Planilha da B3<br/>lida no navegador"]:::ext

    classDef user fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef app fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
    classDef store fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef ext fill:#ea580c,stroke:#9a3412,color:#fff,stroke-width:2px
```

## 🧰 Stack

| Área | Tecnologia |
| --- | --- |
| ⚡ Build e dev server | Vite 8 e TypeScript (`tsc -b` no build) |
| 🎨 Interface | React 19, Chakra UI v3 |
| 🧭 Roteamento | react-router (`BrowserRouter`) |
| 🕯️ Candles e bandas | lightweight-charts 5 |
| 📈 Linhas (patrimônio e simulador) | `@chakra-ui/charts` (sobre Recharts 3) |
| 🔣 Ícones | react-icons, conjunto Lucide (`react-icons/lu`) |
| 🔤 Fonte | Fira Code (`@fontsource-variable/fira-code`) |
| 📅 Datas | `@internationalized/date` (calendário do Chakra) |
| 📄 Planilha | `read-excel-file` (.xlsx); .csv lido sem biblioteca |
| 🌐 HTTP | axios, pela camada genérica `app/src/lib/http/` (`createHttpClient`, `HttpError`, `shouldRetry`, `retryDelay`) |
| 🗄️ Cache de consultas | TanStack Query 5, com `QueryClient` em `main.tsx` |
| 📋 Tabelas | TanStack Table 8 (ordenação e filtros). A v9 exige configuração de features e não foi adotada |
| 🧪 Testes e lint | Vitest (415 testes da lógica) e oxlint |

## 🗂️ Estrutura de pastas

```
app/src/
  components/
    atoms/        campos, tabelas e seletores sem regra de negócio; cada um em sua pasta, com types/
    molecules/    explicações, cabeçalhos, gráficos, menus e cartões de resultado; cada um em sua pasta, com types/
    organisms/    seções com estado e dados. Cada uma pode ter, na própria pasta:
                    hooks/    lógica de tela
                    types/    props, tipos e constantes de texto
                    schema/   regras de formulário: validação dos campos
                    utils/    funções puras usadas só por ela
    templates/    Layout/, cada um em sua pasta, com types/, hooks/ e utils/ quando tiver
    providers/    estado global, cada provedor em sua pasta: MarketProvider/ (mercado), ColorModeProvider/ (modo claro e escuro) e SimulatorValuesProvider/ (valores compartilhados entre simulador e calculadora)
  pages/          uma página por rota: Home, GuidePage, OperationsPage, OptionsPage, GradePage, ProjectionPage
  lib/            regras de negócio puras e testáveis, por assunto (financas, simulador, graficos, mercado,
                  planilha, datas, tema, persistencia, navegacao), cada um com hooks/ quando tiver hooks; http/ (cliente HTTP)
  theme.ts        tema do Chakra
```

## 🧱 Camadas de componentes

```mermaid
flowchart TB
    P["📄 Páginas<br/>pages/"]:::page --> O["🧩 Organismos<br/>com estado e dados"]:::org
    O --> M["🔹 Moléculas<br/>sem regra de negócio"]:::mol
    M --> A["⚛️ Átomos<br/>blocos mínimos"]:::atom
    A --> C["🎨 Chakra UI v3 e bibliotecas de gráfico"]:::lib
    O --> L["📐 lib/<br/>fórmulas e dados puros"]:::logic
    P -. "só monta" .-> P

    classDef page fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
    classDef org fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef mol fill:#0891b2,stroke:#155e75,color:#fff,stroke-width:2px
    classDef atom fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef lib fill:#525252,stroke:#262626,color:#fff,stroke-width:2px
    classDef logic fill:#ea580c,stroke:#9a3412,color:#fff,stroke-width:2px
```

- **Átomos** encapsulam os componentes compostos do Chakra com `.Root` (ex.: `Select`, `DataTable`, `NumberField`, `FileField`). Páginas e organismos não usam `.Root` diretamente.
- **Moléculas** combinam átomos sem regra de negócio: `MenuNavegacao` (coluna lateral e barra inferior), `FaixaCotacao` (preço e variação no topo), `Kpi`, `SegmentedControl`, `LineChart`, `WealthChart`, `AnchorSection`, `Collapsible`, `Explanation` (ícone e diálogo de explicação), `CarrosselDeExplicacao` (passos do diálogo, com o `Carousel` do Chakra), `ExplanationItem`, `SectionHeader`, `ChartMenu`, `BotaoDeConfiguracao`, `EditorEmAbas`, `RodapeDoEditor`, `QuoteTooltip`, `ViewExplanation`, `PernaCompraTrava` (campos da perna comprada da trava).
- **Organismos** têm estado e dados: `BollingerChart`, `Simulator`, `CurvesSimulator`, `BasketSimulator`, `TravaSimulator`, `GradeDeOpcoes`, `PrecoTeto`, `OperationsTable`, `ImportedOptionsSection`, `EarningsSummary`, `ReturnCalculator`, `WealthProjection`, `PutGuide`, `OptionsImport`, `EditorDeParametros`, `EditorDeVolume`.

Regras completas de classificação e de interface estão no `CLAUDE.md`.

## 🧭 Rotas e menu

```mermaid
flowchart LR
    MENU["🧭 Menu"]:::menu --> G["📘 Guia PUT<br/>/guia"]:::page
    MENU --> H["🏠 Home<br/>/"]:::page
    MENU --> OP["📒 Operações<br/>/operacoes"]:::page
    MENU --> OPC["📋 Opções<br/>/opcoes"]:::page
    MENU --> GRD["📊 Grade de opções<br/>/grade"]:::page
    MENU --> PAT["💰 Patrimônio<br/>/projecao"]:::page
    H --> HG["📈 Gráfico"]:::sec
    H --> HS["🧮 Simulador"]:::sec
    H --> HC["🧾 Calculadora"]:::sec
    OP --> OG["🏆 Ganhos"]:::sec
    X["❓ Qualquer outro endereço"]:::warn --> H

    classDef menu fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef page fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
    classDef sec fill:#0891b2,stroke:#155e75,color:#fff,stroke-width:2px
    classDef warn fill:#dc2626,stroke:#7f1d1d,color:#fff,stroke-width:2px
```

| Caminho | Página | Conteúdo |
| --- | --- | --- |
| `/` | `Home` | Gráfico de Bollinger, simulador e calculadora de retorno |
| `/guia` | `GuidePage` | Guia da PUT coberta, passo a passo |
| `/operacoes` | `OperationsPage` | Tabela de operações e, logo abaixo, os ganhos (âncora `#ganhos`) |
| `/opcoes` | `OptionsPage` | Opções importadas da planilha, com busca, filtros, ordenação e paginação |
| `/grade` | `GradePage` | Grade de opções da PETR4 pela brapi, só para leitura |
| `/projecao` | `ProjectionPage` | Patrimônio: projeção mês a mês |
| qualquer outro | redireciona para `/` | |

O menu mostra só páginas, na coluna lateral do desktop e na barra inferior do celular. Seções dentro de uma página (Simulador, Calculadora e Ganhos) não aparecem nele. A regra de rotas está no `CLAUDE.md`, e o `netlify.toml` envia todo endereço para o `index.html`.

## 🧮 Simulador de opções

Dentro da Home, o simulador tem uma moldura única que envolve as visões, os controles e o gráfico.

```mermaid
flowchart TB
    CESTA["🧺 BasketSimulator<br/>tabela de opções sempre visível e total"]:::input --> PAR["📐 lib/simulator<br/>primeira opção = posição de referência"]:::logic
    PAR --> VIS{"👆 Visão escolhida?"}:::decide
    VIS -- "nenhuma" --> AVISO["⚠️ Aviso: escolha uma visão"]:::warn
    VIS -- "2D" --> CURVAS["📈 CurvesSimulator<br/>tabela de curvas somadas entre as opções"]:::view
    VIS -- "Trava" --> TRAVA["⇆ TravaSimulator<br/>venda = primeira opção da cesta"]:::view
    CURVAS --> MODO{"🎛️ Modo"}:::decide
    MODO -- "Datas relevantes" --> DAT["📅 Curvas da tabela"]:::mode
    MODO -- "Passagem do tempo" --> TEMPO["⏱️ Slider de data<br/>último negócio → vencimento"]:::mode
    MODO -- "Variação da volatilidade" --> VOL["🎚️ Slider de volatilidade"]:::mode
    CESTA --> IMP["📄 Opção importada<br/>preenche campos"]:::data

    classDef input fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef logic fill:#ea580c,stroke:#9a3412,color:#fff,stroke-width:2px
    classDef decide fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef warn fill:#dc2626,stroke:#7f1d1d,color:#fff,stroke-width:2px
    classDef view fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
    classDef mode fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef data fill:#0891b2,stroke:#155e75,color:#fff,stroke-width:2px
```

## 🔄 Fluxo de dados

1. **Campos:** cada campo guarda texto e, quando precisa de número, converte com `parseBR` (`lib/formatacao/numbers.ts`).
2. **Persistência:** o que precisa sobreviver ao recarregamento passa por `usePersistido` (`lib/usePersistido.ts`), em `localStorage` ou `sessionStorage` (veja [dados-e-armazenamento.md](dados-e-armazenamento.md)).
3. **Fórmulas:** ficam em `lib/` como funções puras. Os componentes só chamam essas funções e mostram o resultado.
4. **Mercado global:** `MarketProvider` (em `providers/`, acima das rotas) guarda o ticker, a cotação, o histórico, a taxa base de juros e as opções importadas. O topo da Home mostra ticker e taxa, as abas do gráfico escolhem o ticker, e a página Opções importa a planilha; o gráfico e o simulador só leem esse estado.

```mermaid
sequenceDiagram
    autonumber
    actor U as 👤 Usuário
    participant B as 📊 Abas do gráfico
    participant M as 🧠 MarketProvider
    participant Q as 🗄️ TanStack Query
    participant API as 📡 brapi
    U->>B: escolhe ou digita o ticker
    B->>M: escolherTicker(ticker)
    M->>Q: cotação (atualizada a cada minuto no pregão) e histórico (cache 24 h)
    Q->>API: GET /api/quote/{ticker}
    API-->>Q: cotação, logo e candles diários
    Q-->>M: dados prontos ou erro com nova tentativa
    M-->>B: estado de mercado
    B-->>U: gráfico e simulador atualizados
```

## 🧪 Gráficos

| Gráfico | Biblioteca | Onde |
| --- | --- | --- |
| 🕯️ Candles, bandas e volume | lightweight-charts | `BollingerChart`; faixa entre bandas em `lib/bandaPreenchida.ts`. Cada período da barra de tempo (`lib/graficos/periodos.ts`) escolhe a janela e o tamanho dos candles: diário vem do histórico global, os demais de `useSerieDoIntervalo` (com o período de `lib/mercado/intervalos.ts`) |
| 📈 Linhas (curvas e patrimônio) | `@chakra-ui/charts` (Recharts 3) | `LineChart` (simulador) e `WealthChart` (patrimônio), dentro de `ResponsiveContainer` |

A dica do gráfico de linhas (`QuoteTooltip`) mostra a data de hoje, a cotação de referência, a cotação sob o cursor com a variação e o resultado de cada curva.

## 📏 Layout e largura

- Conteúdo com largura máxima de 1440px, que sobe para 2240px a partir de 1536px (monitores ultrawide).
- Cartões (`AnchorSection`) têm três larguras: `inteira`, `metade` (uma coluna a partir de md) e `ultrawide` (largura toda até 2xl). Com `semCartao`, a seção fica direto na página, sem moldura: Guia PUT, Opções importadas, Operações (tabela e ganhos) e Patrimônio usam essa forma. Só a Home continua em cartões.
- Tabelas (`DataTable`) rolam horizontalmente dentro do cartão em todas as larguras, para que nenhuma coluna fique cortada sem como alcançá-la.
- Espaçamento em escala (1 a 5 do Chakra). Os papéis de cada valor estão no `CLAUDE.md`.

## 🌗 Tema e modo claro/escuro

- Modo escuro é o padrão. O `next-themes` (em `providers/ColorModeProvider`) guarda a escolha em `localStorage` (chave `renda-plus-tema`) e põe a classe `dark` ou `light` no `<html>`. O hook `useColorMode` (em `lib/tema/hooks/`) expõe `modo` e `alternar`.
- Cores fixas ficam em `lib/constants.ts`. Componentes usam tokens do Chakra ou a paleta `pastelGreen` (azul-petróleo, nome mantido) do `theme.ts`.
- Linhas e candles de ganho, perda e séries usam uma cor só nos dois modos, com pelo menos 3:1 contra o fundo claro e o escuro. Texto que aparece no gráfico (valores da legenda) usa `COR_GRAFICO[modo]` (`altaTexto` e `baixaTexto`), com pelo menos 4,5:1. Transparência de cor em gráfico passa por `lib/graficos/cores.ts` (`comAlpha`).
- Gráficos leem o modo com `useModo()` e escolhem as cores de `COR_GRAFICO[modo]`.

## ⚠️ Pontos de atenção

- O bundle tem arquivos grandes (Recharts e lightweight-charts), e o build mostra aviso de chunk acima de 500 kB. Não impede o deploy.
- Há premissas numéricas fixas que precisam de confirmação; a lista está em [calculos.md](calculos.md).
- O `CLAUDE.md` ainda descreve partes antigas da Home (guia e rotas); ver a seção de pendências.
