# 📊 Renda Plus Analyser

> Ferramenta pessoal para acompanhar operações com opções da B3 (PUT vendida com garantia na renda fixa) e calcular o retorno com juros da Renda Plus.

Última atualização: 2026-12-17

## 🧭 Visão geral

```mermaid
flowchart LR
    U(["👤 Você"]):::user --> SITE["🖥️ Renda Plus Analyser<br/>site sem servidor"]:::app
    SITE --> P1["📘 Guia da PUT"]:::page
    SITE --> P2["🏠 Home<br/>gráfico, simulador, calculadora"]:::page
    SITE --> P3["📒 Operações e ganhos"]:::page
    SITE --> P4["📋 Opções importadas"]:::page
    SITE --> P5["💰 Patrimônio"]:::page
    SITE --> DADOS[("💾 Dados só no seu navegador")]:::store

    classDef user fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef app fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
    classDef page fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef store fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
```

## ✨ Páginas

| Menu | Caminho | O que faz |
| --- | --- | --- |
| 📘 **Guia PUT** | `/guia` | Passo a passo da venda de PUT coberta, com exemplo de lastro e cenários no vencimento |
| 🏠 **Home** | `/` | Topo (ticker, cotação e taxa de juros só para leitura, alterada nos campos de taxa das seções), gráfico de Bollinger com candles (abas de tickers, começando por PETR4, com + para adicionar PETR4, MGLU3, VALE3 e ITUB4, os gratuitos da brapi; barra de tempo com 9 períodos, de 1 dia a máximo, cada um com seu tamanho de candle), simulador de opções e calculadora de retorno. Camadas do gráfico incluem a linha do petróleo WTI (EIA, em escala própria, com chave em `VITE_EIA_API_KEY`) e o editor de indicadores (Valores, Estilo e Visibilidade por período) |
| 📒 **Operações** | `/operacoes` | Tabela de operações de PUT e o resumo dos ganhos, logo abaixo |
| 📋 **Opções** | `/opcoes` | Opções importadas da planilha da B3, com busca, filtros, ordenação e paginação (10, 20, 50 ou 100 linhas por página) |
| 💰 **Patrimônio** | `/projecao` | Projeção de patrimônio mês a mês, com SELIC convertida para o mês |

## 🧮 Simulador de opções

Dentro da Home, a tabela de opções fica sempre visível, no formato do opcoes.net: uma linha por opção, com C/V, quantidade, tipo, vencimento, strike, código da planilha e preço de entrada à esquerda; preço simulado, último negócio, volatilidade e gregas à direita; e o total e as gregas somadas no rodapé. A primeira opção é a posição de referência das visões 3D, Preço × vol. e Trava.

Abaixo da tabela, as visões (o gráfico só aparece depois que você escolhe uma):

| Visão | O que mostra |
| --- | --- |
| 📈 **2D** | Curvas de payoff, delta e theta numa tabela editável, com a volatilidade de cada opção, somadas entre as opções. O modo "Passagem do tempo" tem um controle de data, do último negócio (ou hoje) até o vencimento. O modo "Variação da volatilidade" tem um controle de volatilidade |
| 🧊 **3D** | Superfície do resultado por preço da ação e dias até o vencimento |
| ⇆ **Trava** | Trava de baixa de PUT: a perna vendida é a primeira opção da cesta, e a comprada só escolhe strike, preço e volatilidade, no mesmo vencimento e quantidade. Resumo com crédito, largura, perda máxima e breakeven, e gráfico com as linhas de referência. Com opções importadas, sugere a compra pelo mesmo vencimento; sem elas, usa o modelo como exemplo ilustrativo |
| 📉 **Preço × vol.** | Resultado da primeira opção por preço da ação: uma curva hoje, com a volatilidade atual, e três no vencimento, com a volatilidade 5 pontos abaixo, atual e 5 acima |

A volatilidade é digitada, ou vem da planilha importada quando a opção corresponde a uma delas, ou é calculada a partir do preço de entrada.

## 🏗️ Arquitetura

```mermaid
flowchart TB
    subgraph UI["🎨 Interface"]
        PAG["📄 Páginas<br/>só montam os cartões"]:::page
        ORG["🧩 Organismos<br/>seções com estado"]:::org
        MOL["🔹 Moléculas<br/>explicações, cabeçalhos, gráficos"]:::mol
        ATO["⚛️ Átomos<br/>campos e tabelas"]:::atom
    end
    subgraph LOGIC["🧠 Lógica"]
        LIB["📐 lib/<br/>fórmulas, datas, planilha, persistência"]:::logic
        MERC["🌐 MarketProvider<br/>cotação, histórico e taxa"]:::mercado
    end
    PAG --> ORG --> MOL --> ATO
    ORG --> LIB
    ORG --> MERC
    MERC --> API["📡 brapi.dev"]:::ext
    ORG --> STORE[("💾 localStorage<br/>sessionStorage")]:::store

    classDef page fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
    classDef org fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef mol fill:#0891b2,stroke:#155e75,color:#fff,stroke-width:2px
    classDef atom fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef logic fill:#ea580c,stroke:#9a3412,color:#fff,stroke-width:2px
    classDef mercado fill:#db2777,stroke:#831843,color:#fff,stroke-width:2px
    classDef ext fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef store fill:#525252,stroke:#262626,color:#fff,stroke-width:2px
```

Detalhes de rotas, componentes e fluxo de dados estão em [docs/arquitetura.md](docs/arquitetura.md).

## 🧰 Tecnologias

| Área | Tecnologia |
| --- | --- |
| ⚡ Build | Vite 8 + TypeScript (`tsc -b` no build) |
| ⚛️ Interface | React 19 e Chakra UI v3 |
| 📈 Gráficos | lightweight-charts (candles e bandas), `@chakra-ui/charts` sobre Recharts 3 (linhas), Plotly sob demanda (3D) |
| 🗄️ Dados de mercado | TanStack Query 5 (cache), axios (camada HTTP genérica) |
| 📋 Tabelas | TanStack Table 8 (ordenação e filtros) |
| 🔤 Fonte | Fira Code, única do site |
| 🧪 Qualidade | Vitest (101 testes da lógica) e oxlint |

## 🚀 Como rodar

```bash
cd app
npm install
npm run dev      # 🚀 servidor de desenvolvimento
npm run build    # 🏗️ verificação de tipos e build de produção
npm run lint     # 🔍 oxlint, sem avisos
npx vitest run   # 🧪 testes da lógica
```

Publicação: Netlify, com a configuração em `netlify.toml` (build dentro de `app/`, Node 22). Veja [docs/desenvolvimento.md](docs/desenvolvimento.md).

## 🔒 Dados e privacidade

- 💾 Não há servidor. O que você digita fica só no seu navegador.
- 📄 A planilha de opções é lida no seu navegador, sem envio. Fica só na sessão da aba.
- 📡 As chamadas de rede são para a [brapi](https://brapi.dev) (cotação e histórico, com o ticker que você digitar) e para a API do [Banco Central](https://dadosabertos.bcb.gov.br) (Selic meta, série 432, que define a taxa base enquanto você não digitar outra; e dólar PTAX, série 1, só para consulta na faixa do topo).

Na planilha, a letra da série indica tipo e mês (A a L são calls, M a X são puts, de janeiro a dezembro), conforme a [brapi](https://brapi.dev/mercado/opcoes). O vencimento mensal cai na [3ª sexta-feira do mês, segundo a B3](https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm).

## 🧮 Fórmulas principais

| Item | Cálculo |
| --- | --- |
| 🛡️ Garantia | strike × quantidade |
| 💵 Prêmio total | prêmio × quantidade |
| 📊 Resultado | com recompra: (prêmio − recompra) × quantidade; com exercício: (prêmio − (strike − preço)) × quantidade; senão: prêmio total |
| 📈 Retorno total (com juros) | (resultado + juros) ÷ garantia × 100 |
| 🏦 Juros da garantia | garantia × ((1 + taxa)^(dias ÷ 365) − 1) |
| ➕ Prêmio + RF | prêmio (resultado) + juros da garantia |

Todas as fórmulas, com casos e limitações, estão em [docs/calculos.md](docs/calculos.md).

## 🗺️ Próximos passos

- ⚖️ Aviso legal no rodapé (texto a definir)
- 🎨 Paleta de marca definitiva (o azul-petróleo é provisório)
- 🧪 Testes automáticos de interface
- 🔎 Confirmar a premissa de 1 ponto percentual nas colunas "c/ RF" de Operações (ver [calculos.md](docs/calculos.md))

## ⚠️ Aviso

Conteúdo educacional. Não é recomendação de investimento.
