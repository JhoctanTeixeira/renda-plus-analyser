# Arquitetura técnica

Última atualização: 2026-12-10

## Visão geral

Aplicação somente de front-end, sem servidor. Os dados digitados ficam no navegador. A cotação e o histórico vêm da API pública da brapi, e a Selic é citada com link ao Banco Central, sem consumo de API.

## Stack

| Área | Tecnologia |
| --- | --- |
| Build e dev server | Vite 8 e TypeScript (`tsc -b` no build) |
| Interface | React 19, Chakra UI v3 |
| Roteamento | react-router (`BrowserRouter`) |
| Gráfico de candles e bandas | lightweight-charts 5 |
| Gráfico de linhas (patrimônio e curvas) | `@chakra-ui/charts` (sobre Recharts 3) |
| Superfície 3D | Plotly (`plotly.js-dist-min`), carregado sob demanda com `import()` |
| Ícones | react-icons, conjunto Lucide (`react-icons/lu`) |
| Fonte | Fira Code (`@fontsource-variable/fira-code`) |
| Datas | `@internationalized/date` (usada pelo calendário do Chakra) |
| Leitura de planilha | `read-excel-file` |
| Requisições HTTP | axios, pela camada genérica `app/src/lib/http/`: cliente por API (`createHttpClient`), erro padronizado (`HttpError`) e política de nova tentativa (`shouldRetry`, `retryDelay`) |
| Cache de consultas à brapi | TanStack Query 5 (`@tanstack/react-query`), com `QueryClient` em `main.tsx` |
| Tabelas com ordenação e filtros | TanStack Table 8 (`@tanstack/react-table`). A v9 exige configuração de features e não foi adotada por enquanto |
| Testes e lint | Vitest (fórmulas em `src/lib`) e oxlint |

## Estrutura de pastas

```
app/src/
  main.tsx              ponto de entrada (StrictMode, fonte, App)
  App.tsx               ChakraProvider, TemaProvider, BrowserRouter e rotas
  theme.ts              tema do Chakra: fundo global e paleta verde pastel
  index.css             estilos globais mínimos
  pages/                uma página por rota
    Home.tsx            "/" — guia, gráfico, simulador, calculadora, ganhos e projeção
    OperationsPage.tsx  "/operacoes"
    ProjectionPage.tsx  "/projecao"
  templates/            Layout (navbar, troca de modo, rodapé) e TemaProvider
  components/
    atoms/              blocos mínimos sem regra de negócio
    molecules/          pequenos grupos de átomos, sem estado de negócio
    organisms/          seções completas, com estado e dados
  lib/                  lógica pura e testável (fórmulas, formatação, persistência)
  types/                declarações de módulos sem tipagem (Plotly)
```

## Camadas de componentes

As regras de classificação estão no `CLAUDE.md`. Na prática:

- **Átomos** encapsulam os componentes compostos do Chakra com `.Root` (ex.: `Select` usa `NativeSelect`, `DataTable` usa `Table`, `NumberField` usa `Field`). Páginas e organismos não usam `.Root` diretamente.
- **Moléculas** combinam átomos sem regra de negócio: `Kpi` (Stat do Chakra), `SegmentedControl` (SegmentGroup), `ValueBar` (Progress), `LineChart` e `WealthChart` (gráficos de linha), `AnchorSection` (Card), `Collapsible` (Accordion) e `Explanation`.
- **Organismos** têm estado e dados: as seções do site, como `BollingerChart`, `Simulator`, `OperationsTable`, `ReturnCalculator`, `WealthProjection` e `EarningsSummary`.

Na `Home`, o simulador publica prêmio, quantidade e strike num contexto (`lib/valoresSimulacao.ts`), e a calculadora de retorno usa esses valores como ponto de partida. A calculadora continua editável.

Componentes de dados compartilhados: `NumberField` e `NumericInput` (números formatados ao sair do campo), `TextField`, `DateField` (calendário do Chakra), `SliderField` (slider do Chakra) e `CheckboxField`.

## Rotas

| Caminho | Página | Conteúdo |
| --- | --- | --- |
| `/` | `Home` | Guia PUT (topo), gráfico de Bollinger, simulador e calculadora de retorno |
| `/operacoes` | `OperationsPage` | Tabela de operações e, logo abaixo, o resumo dos ganhos (âncora `#ganhos`) |
| `/projecao` | `ProjectionPage` | Projeção de patrimônio |
| qualquer outro | redireciona para `/` | |

A regra de rotas está no `CLAUDE.md`. O menu leva às seções da Home por âncoras (`/#guia`, `/#grafico` etc.), e o `netlify.toml` envia todo endereço para o `index.html`, para que o acesso direto a `/operacoes` e `/projecao` funcione no site publicado.

## Layout e largura

- Conteúdo com largura máxima de 1440px, que sobe para 2240px a partir de 1536px (monitores ultrawide).
- Cartões (`AnchorSection`) têm três modos de largura: `inteira` (sempre a largura toda), `metade` (uma coluna a partir de md) e `ultrawide` (largura toda até 2xl, uma coluna a partir dele).
- Tabelas (`DataTable`) não rolam em telas médias e maiores; no celular rolam horizontalmente dentro do próprio cartão.

## Tema e modo claro/escuro

- Modo escuro é o padrão. A escolha é lembrada em `localStorage` (chave `renda-plus-modo`). `aplicarModo` (em `lib/modo.ts`) põe a classe `dark` ou `light` no `<html>` e define `color-scheme`.
- Cores fixas do projeto ficam em `lib/constants.ts`. Componentes usam tokens do Chakra (`fg`, `fg.muted`, `bg.muted`, `green.fg`, `red.fg`) ou a paleta `pastelGreen` do `theme.ts`.
- Gráficos leem o modo com `useModo()` e escolhem as cores de `COR_GRAFICO[modo]`.

## Fluxo de dados

1. O usuário digita nos campos. Cada campo guarda texto e, quando precisa de número, converte com `parseBR` (`lib/numbers.ts`).
2. Os valores que precisam sobreviver ao recarregamento passam por `usePersistido` (`lib/usePersistido.ts`), que grava em `localStorage` ou `sessionStorage`.
3. As fórmulas ficam em `lib/` como funções puras. Os componentes só chamam essas funções e mostram o resultado.
4. O ticker consultado, a cotação, o histórico e a taxa base de juros são globais: `MercadoProvider` (em `templates/`, acima das rotas) guarda o ticker pedido e faz a consulta com o TanStack Query. Uma única requisição à brapi (`/api/quote/{ticker}?range=5y&interval=1d`) traz nome, logo, preço atual e o histórico diário com datas. A barra do topo da Home (`BarraMercado`) controla o ticker e a taxa; o gráfico de Bollinger e o simulador só leem esse estado. Os campos de juros (simulador, calculadora e projeção) mostram a taxa base. A cotação vale 60 segundos no cache e não é atualizada sozinha: uma nova busca acontece ao clicar em Carregar. Os dados de mercado vêm da brapi em `lib/brapi.ts`. As buscas passam pelo cache do TanStack Query em `lib/consultasBrapi.ts`: a cotação vale 1 minuto e o histórico 5 minutos, sem refazer a chamada dentro desse prazo. O histórico é convertido por `toCandles` e `toVolumeBars` antes de chegar aos gráficos.
5. Planilhas de opções da B3 são lidas em `lib/importarPlanilha.ts`, com CSV em `lib/csv.ts` e regras da planilha em `lib/planilhaOpcoes.ts`. Os dados importados ficam só na sessão. A tabela de opções importadas (`ImportedOptionsTable`) ordena ao clicar no cabeçalho e filtra por código, tipo e situação.

## Gráficos

- **Candles e bandas:** lightweight-charts em `BollingerChart`. A faixa entre as bandas é uma primitiva própria (`lib/bandaPreenchida.ts`) que desenha o polígono no canvas. O volume fica numa escala própria embaixo do gráfico.
- **Linhas:** `@chakra-ui/charts` em `WealthChart` (patrimônio) e `LineChart` (curvas do simulador). Os gráficos ficam dentro de `ResponsiveContainer`.
- **3D:** `Surface3D` carrega o Plotly sob demanda, para não pesar no primeiro carregamento.

## Pontos de atenção

- O bundle tem arquivos grandes (Plotly, Recharts e lightweight-charts), e o build mostra aviso de chunk acima de 500 kB. Não impede o deploy.
- Há premissas numéricas fixas que precisam de confirmação; a lista está em `calculos.md`.
