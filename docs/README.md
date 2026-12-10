# Documentação técnica

Documentação do Renda Plus Analyser para quem vai dar manutenção ou evoluir o projeto. Fica no repositório e é atualizada a cada mudança relevante.

| Documento | O que tem |
| --- | --- |
| [arquitetura.md](arquitetura.md) | Stack, estrutura de pastas, camadas de componentes, rotas, tema e fluxo de dados |
| [calculos.md](calculos.md) | Fórmulas: calculadora de retorno, projeção, Black-Scholes, Bollinger, operações e planilha |
| [dados-e-armazenamento.md](dados-e-armazenamento.md) | Chaves do `localStorage` e `sessionStorage`, fontes de dados externas e importação de planilha |
| [desenvolvimento.md](desenvolvimento.md) | Comandos, testes, lint, build, deploy no Netlify e como manter esta pasta |

Para as regras de código e de interface (idioma, componentes, cores, formatação), veja o `CLAUDE.md` na raiz. O `README.md` da raiz é o resumo para quem chega ao projeto.

## Como manter

- Mudou uma fórmula? Atualize `calculos.md` e o teste correspondente.
- Criou ou renomeou uma chave de armazenamento? Atualize `dados-e-armazenamento.md`.
- Mudou rota, camada ou dependência? Atualize `arquitetura.md`.
- Mudou comando, teste ou deploy? Atualize `desenvolvimento.md`.
- Ao entregar uma mudança, registre a data de atualização no topo do documento alterado.
