# Renda Plus Analyser

Página estática para acompanhar operações com opções da B3 (PUT vendida, coberta pela renda fixa) e calcular o retorno da operação com juros da garantia na Renda Plus.

## O que tem na página

- **Guia da PUT coberta:** passo a passo de como a operação funciona, com fontes.
- **Gráfico:** candles com bandas de Bollinger (período e desvios ajustáveis), dados da brapi.
- **Simulador:** posição com opções e gregas por Black-Scholes, com visualização 2D, 3D e basket.
- **Operações (OPCOES):** tabela de operações registradas.
- **Resumo dos ganhos:** resultado das operações, com exemplos de cálculo do retorno.
- **Calculadora:** retorno da PUT vendida com juros da garantia (Renda Plus).
- **Projeção:** evolução do patrimônio com aportes, operação e SELIC.

## Como usar

Abra `index.html` no navegador. Não há build nem instalação.

Os dados digitados (operações, simulador e projeção) ficam salvos no `localStorage` do próprio navegador. Eles não são enviados para nenhum servidor.

## Fórmulas da calculadora

| Item | Cálculo |
| --- | --- |
| Garantia | strike × quantidade |
| Prêmio total | prêmio × quantidade |
| Resultado | sem recompra e sem exercício: prêmio total. Com exercício: (prêmio − (strike − preço)) × quantidade. Com recompra: (prêmio − recompra) × quantidade |
| Retorno da operação | resultado ÷ garantia × 100 |
| Retorno máximo | prêmio total ÷ garantia × 100 |
| Anualizado (simples) | retorno × 365 ÷ dias |
| Juros da garantia | garantia × ((1 + taxa)^(dias / 365) − 1) |
| Retorno total (com juros) | (resultado + juros) ÷ garantia × 100 |

Obrigatórios para calcular: prêmio, quantidade e strike. Dias são opcionais: sem eles, não há anualizado nem juros.

## Fontes de dados

- Cotações e histórico: [brapi.dev](https://brapi.dev).
- Selic: [Banco Central do Brasil](https://dadosabertos.bcb.gov.br).
- Conceitos de opções e gregas: links na própria página, em cada seção.

## Aviso

Conteúdo educacional. Não é recomendação de investimento.

## Próximos passos

- [ ] Separar CSS e JavaScript em arquivos próprios.
- [ ] Testes automáticos para as fórmulas da calculadora.
- [ ] Revisar o visual em telas pequenas.
