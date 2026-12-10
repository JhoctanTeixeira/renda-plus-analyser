# Renda Plus Analyser

Ferramenta para acompanhar operações com opções da B3 (PUT vendida, com garantia na renda fixa) e calcular o retorno com juros da garantia na Renda Plus.

Última atualização: 2026-12-10

## Stack

- Vite + React 19 + TypeScript
- Chakra UI v3 (componentes, layout e tema; paleta verde pastel em `app/src/theme.ts`)
- Chakra Charts (`@chakra-ui/charts`, sobre Recharts 3): gráficos de linha (patrimônio e curvas do simulador)
- lightweight-charts: gráfico de candles com bandas de Bollinger e volume
- Plotly (`plotly.js-dist-min`, carregado sob demanda): superfície 3D do simulador
- read-excel-file (carregado sob demanda): leitura da planilha de opções em .xlsx; .csv é lido sem biblioteca
- Fira Code (`@fontsource-variable/fira-code`): fonte única do site
- Vitest (testes das fórmulas) e oxlint (lint)
- react-router: a Home (`/`) traz as seções em âncoras; operações e ganhos ficam juntas em `/operacoes` (ganhos em `/operacoes#ganhos`), e a projeção tem página própria (`/projecao`). O Netlify redireciona todo endereço para o `index.html` (`netlify.toml`)
- Implantação no Netlify, configurada em `netlify.toml` (build dentro de `app/`, Node 22)

## Comandos

```bash
cd app
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # type-check + build de produção
npm run lint     # oxlint
npx vitest run   # testes das fórmulas
```

## Status

Site em Vite + React + Chakra. A página inicial (`/`) reúne o guia e as ferramentas, e o menu leva às seções por âncora; operações e ganhos ficam juntas em uma página, e a projeção tem página própria. Modo escuro por padrão, com modo claro em off-white. Layout responsivo: uma coluna no celular, cards lado a lado em telas médias e, em monitores ultrawide (a partir de 1536px), pares de cards também lado a lado:
- Guia da PUT coberta (`/#guia`)
- Gráfico com bandas de Bollinger, dados da brapi, e cabeçalho com logo, nome da empresa, preço e variação do dia (`/#grafico`)
- Simulador: ao buscar o ativo, mostra logo, nome da empresa, preço e variação da cotação da brapi; importação de planilha de opções da B3 (.xlsx ou .csv); ao trocar strike ou vencimento, traz prêmio e volatilidade da opção correspondente; com planilha, a lista de strikes mostra só os dela; ao chegar a cotação, o strike vai para o mais próximo de R$ 2,00 abaixo dela; campo de juros (% a.a.), que usa a Selic de 13,75% a.a. quando fica vazio; posição 2D com volatilidade editável, curvas, 3D (Plotly) e basket (`/#simulador`)
- Calculadora de retorno da PUT vendida com Renda Plus (`/#calculadora`)
- Tabela de operações (`/operacoes`)
- Resumo dos ganhos, na mesma página das operações (`/operacoes#ganhos`)
- Projeção de patrimônio (`/projecao`), com SELIC anual convertida para o mês e gráfico com legenda e detalhe ao passar o mouse

A versão anterior em HTML fica em `legacy/` apenas como referência. Dados de operações, projeção e simulador ficam no navegador (localStorage). A planilha de opções importada fica só na sessão da aba (sessionStorage) e some ao fechá-la.

Ainda não feito: aviso legal no rodapé, paleta de marca definitiva (o verde pastel é provisório), testes automáticos da interface.

## Fórmulas da calculadora

| Item | Cálculo |
| --- | --- |
| Garantia | strike × quantidade |
| Prêmio total | prêmio × quantidade |
| Resultado | sem recompra e sem exercício: prêmio total. Com exercício: (prêmio − (strike − preço)) × quantidade. Com recompra: (prêmio − recompra) × quantidade |
| Retorno da operação | resultado ÷ garantia × 100 |
| Retorno máximo | prêmio total ÷ garantia × 100 |
| Anualizado (simples) | retorno × 365 ÷ dias |
| Juros da garantia | garantia × ((1 + taxa)^(dias ÷ 365) − 1) |
| Retorno total (com juros) | (resultado + juros) ÷ garantia × 100 |

Obrigatórios: prêmio, quantidade e strike. Dias são opcionais: sem eles, não há anualizado nem juros.

## Dados e privacidade

Por enquanto, não há servidor: o que você digita fica só neste navegador, e a planilha de opções é lida aqui, sem envio. Cotações e histórico virão da [brapi.dev](https://brapi.dev); a Selic, do [Banco Central do Brasil](https://dadosabertos.bcb.gov.br).

Na planilha de opções, a letra da série indica tipo e mês (A a L são calls, M a X são puts, de janeiro a dezembro), conforme a [brapi](https://brapi.dev/mercado/opcoes). O vencimento mensal cai na [3ª sexta-feira do mês, segundo a B3](https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm). A cotação do ativo é inferida da coluna Dist. (strike ÷ (1 + Dist.)). O prêmio é o último negócio.

## Aviso

Conteúdo educacional. Não é recomendação de investimento.
