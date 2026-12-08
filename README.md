# Renda Plus Analyser

Ferramenta para acompanhar operações com opções da B3 (PUT vendida, com garantia na renda fixa) e calcular o retorno com juros da garantia na Renda Plus.

Última atualização: 2026-12-08

## Stack

- Vite + React 19 + TypeScript
- Chakra UI v3 (componentes e layout)
- react-router (uma rota por menu)
- lightweight-charts (gráfico, quando a seção for portada)
- Vitest (testes das fórmulas) e oxlint (lint)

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

Pronto:
- Calculadora de retorno da PUT vendida (`/calculadora`), com garantia calculada (strike × quantidade), juros da Renda Plus e campos obrigatórios marcados com `*`.
- Testes das fórmulas em `app/src/lib/calculadora.test.ts`.

Ainda na versão anterior (`legacy/controle-e-bollinger.html`), a ser portada para React:
- Guia da PUT coberta
- Gráfico com bandas de Bollinger (dados da brapi)
- Simulador com Black-Scholes e gregas
- Tabela de operações (OPCOES) e resumo dos ganhos
- Projeção de patrimônio com aportes e SELIC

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

Por enquanto, não há servidor: o que você digita fica só neste navegador. Cotações e histórico virão da [brapi.dev](https://brapi.dev); a Selic, do [Banco Central do Brasil](https://dadosabertos.bcb.gov.br).

## Aviso

Conteúdo educacional. Não é recomendação de investimento.
