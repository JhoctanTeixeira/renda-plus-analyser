# 🗄️ Dados e armazenamento

Última atualização: 2026-12-15

Não há servidor. Tudo o que o usuário digita fica no navegador deste computador.

```mermaid
flowchart LR
    subgraph NAV["💻 Navegador deste computador"]
        LS[("💾 localStorage<br/>fica entre visitas")]:::store
        SS[("🧷 sessionStorage<br/>some ao fechar a aba")]:::session
    end
    USR(["👤 Usuário"]):::user --> LS
    USR --> SS
    LS --> ALL["📚 Operações, projeção, simulador,<br/>taxa base e modo"]:::data
    SS --> PLAN["📄 Planilha de opções importada"]:::data
    NAV -. "limpar dados do site apaga tudo" .-> X(["🗑️"]):::warn

    classDef store fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef session fill:#0891b2,stroke:#155e75,color:#fff,stroke-width:2px
    classDef user fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef data fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef warn fill:#dc2626,stroke:#7f1d1d,color:#fff,stroke-width:2px
```

## 🔑 Chaves de armazenamento

Os estados que sobrevivem ao recarregamento passam por `usePersistido` (`app/src/lib/usePersistido.ts`).

| Chave | Onde | Conteúdo | Definida em |
| --- | --- | --- | --- |
| `controle-opcoes-v1` | `localStorage` | Operações de PUT da tabela | `lib/operations.ts` |
| `projecao-operacao-v1` | `localStorage` | Parâmetros da projeção de patrimônio | `WealthProjection.tsx` |
| `renda-plus-taxa-base-v1` | `localStorage` | Taxa de juros digitada pelo usuário em qualquer seção (% a.a.), compartilhada pela página; vazio = segue a Selic consultada | `MarketProvider.tsx` |
| `simulador-curvas-v1` | `localStorage` | Curvas salvas no simulador | `Simulator.tsx` |
| `simulador-basket-v1` | `localStorage` | Opções da cesta | `Simulator.tsx` |
| `simulador-store-v1` | `localStorage` | Estado do simulador na store Redux: visão, modo, valores publicados para a calculadora e perna comprada da trava (a cesta fica em `simulador-basket-v1`) | `store/store.ts` |
| `calculadora-store-v1` | `localStorage` | Campos da calculadora de retorno na store Redux | `store/store.ts` |
| `renda-plus-tema` | `localStorage` | Modo claro ou escuro (gravado pelo `next-themes`) | `providers/ColorModeProvider` |
| `simulador-opcoes-v1` | `sessionStorage` | Opções importadas de planilha (só nesta sessão) | `planilhaOpcoes.ts` |

Regras:
- ⚠️ **Chaves existentes não devem ser renomeadas.** Renomear faz o usuário perder os dados salvos. Se for inevitável, migre os dados antes.
- 🛡️ A leitura é protegida: sem dado, ou se o acesso falhar, o padrão é usado e a página continua funcionando.
- 🔒 Os dados ficam só no navegador.

## 🌐 Fontes de dados externas

| Fonte | Uso | Módulo |
| --- | --- | --- |
| 📡 brapi (`brapi.dev`) | Cotação, nome, logo e candles (e volume) em cada intervalo, numa requisição a `/api/quote/{ticker}` com `range` e `interval`. Candles diários: 5 anos; semanais e mensais: histórico máximo; intradiários (5, 15 e 30 min): período curto. Os períodos da barra de tempo ficam em `lib/graficos/periodos.ts`. Intervalos e períodos que o plano sem token recusar mostram aviso no gráfico | `lib/mercado/brapi.ts`, `lib/mercado/intervalos.ts` e `lib/graficos/periodos.ts` |
| 🏦 Banco Central do Brasil | Selic meta (série 432 do SGS), consulta de 365 dias até hoje; data do último ajuste | Taxa de juros compartilhada (topo e seções) |
| 🏦 Banco Central do Brasil | Dólar PTAX de venda (série 1 do SGS), último valor publicado, com cache de 1 hora | Só a faixa do topo (sem cálculo) |
| 🎓 B3 Bora Investir | Referência de conceitos (apenas links) | Explicações de cada seção |

O app não usa token da brapi: as consultas são feitas sem autenticação.

**Petróleo WTI (EIA).** Preço spot diário do WTI (Cushing), em US$ por barril, na API v2 de petróleo da EIA (`api.eia.gov/v2/petroleum/pri/spt/data/`, produto `EPCWTI`, série diária, as 5.000 datas mais recentes (limite máximo por consulta da API)). A série é guardada no navegador (`renda-plus-petroleo-wti-v2`). Uma nova consulta só acontece quando a linha está ligada sem cache, ou quando o botão de recarregar cotação e gráfico é usado com a linha ligada. Precisa da chave da EIA em `app/.env`, na variável `VITE_EIA_API_KEY`. Como o projeto não tem servidor, a chave vai junto com o site, então é uma chave gratuita e só de leitura. Em dia sem preço do WTI, a linha mantém o último valor, e depois da última data da EIA a linha para.

**Atualização da cotação.** No pregão (dias úteis, das 10h às 17h30 de Brasília, sem os feriados da B3), a cotação é consultada de novo 10 segundos depois do minuto seguinte ao horário do último negócio (`regularMarketTime`), que a brapi publica no segundo 30 de cada minuto. Se a resposta ainda traz o horário anterior, a consulta é repetida em 10 segundos. Se o horário do último negócio tem mais de 5 minutos, a consulta volta a ser de um minuto. Fora do pregão, a consulta espera a abertura seguinte. A aba em segundo plano não consulta. O cabeçalho mostra a hora do último negócio. O histórico é consultado uma vez por ativo e fica em cache por 24 horas (`lib/mercado/pregao.ts`). A camada "Mínima e máxima de 52 semanas", na seção "Camadas do gráfico" do modal Indicadores (desligada por padrão), desenha as linhas `fiftyTwoWeekLow` e `fiftyTwoWeekHigh` da cotação e entra no ajuste de escala enquanto estiver ligada. O cabeçalho do gráfico mostra o horário do último negócio e o volume do dia (`regularMarketVolume`, em formato compacto, como "45,1 mi"). A barra do pregão de hoje no gráfico usa o preço, a abertura, a máxima e a mínima da cotação (`lib/graficos/cotacaoDoDia.ts`): se o histórico ainda não tem o dia de hoje, a barra é acrescentada, e a janela visível segue até ela uma vez por dia.

## 📄 Planilha de opções da B3

```mermaid
flowchart LR
    F["📄 Arquivo .csv ou .xlsx"]:::file --> D["🔍 lib/csv.ts<br/>detecta o separador"]:::logic
    D --> R["📑 lib/planilhaOpcoes.ts<br/>converte as linhas"]:::logic
    R --> OK["✅ Opções válidas<br/>prêmio, strike, vencimento"]:::ok
    R --> IG["⚠️ Linhas ignoradas<br/>sem série ou strike válido"]:::warn
    OK --> SS[("🧷 sessionStorage")]:::session
    OK --> UI["🧮 Simulador, cesta<br/>e página Opções"]:::view

    classDef file fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef logic fill:#ea580c,stroke:#9a3412,color:#fff,stroke-width:2px
    classDef ok fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef warn fill:#dc2626,stroke:#7f1d1d,color:#fff,stroke-width:2px
    classDef session fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef view fill:#1d4ed8,stroke:#1e3a8a,color:#fff,stroke-width:2px
```

- O usuário importa a planilha na página Opções (`OptionsImport`).
- `lib/csv.ts` detecta o separador (`;` ou `,`) e lê o texto.
- `lib/planilhaOpcoes.ts` converte as linhas em opções, com prêmio, strike, vencimento, volatilidade implícita e situação (ITM, ATM ou OTM).
- Dois formatos são reconhecidos: o da B3 (cabeçalho "Ticker", com gregas, variação e posições) e o Opções.Net (cabeçalho "Opção", com vencimento e distância em centésimos). Cada um preenche as colunas que o outro não traz.
- Importar de novo, ou importar o outro formato, atualiza a opção pelo código (ticker) sem duplicar. Campo vazio na planilha nova não apaga o valor que já estava salvo.
- Os dados ficam só no `sessionStorage`. Ao fechar a aba, somem.
- Só erros e o aviso de linhas ignoradas aparecem na tela. A quantidade importada aparece na página Opções.

## 🔐 Privacidade

- 📜 O aviso de que o conteúdo é educacional, sem recomendação de investimento, fica no rodapé do `Layout`.
- 🚫 Não enviar dados pessoais a serviços externos. As únicas chamadas de rede são para a brapi, com o ticker digitado, e para a EIA, sem dado pessoal.
