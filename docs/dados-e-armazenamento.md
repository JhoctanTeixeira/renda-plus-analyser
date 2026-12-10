# Dados e armazenamento

Última atualização: 2026-12-10

Não há servidor. Tudo o que o usuário digita fica no navegador deste computador.

## Chaves de armazenamento

Os estados que sobrevivem ao recarregamento passam por `usePersistido` (`app/src/lib/usePersistido.ts`).

| Chave | Onde | Conteúdo | Definida em |
| --- | --- | --- | --- |
| `controle-opcoes-v1` | `localStorage` | Operações de PUT da tabela | `lib/operations.ts` |
| `projecao-operacao-v1` | `localStorage` | Parâmetros da projeção de patrimônio | `WealthProjection.tsx` |
| `simulador-curvas-v1` | `localStorage` | Curvas salvas no simulador | `Simulator.tsx` |
| `simulador-basket-v1` | `localStorage` | Pernas da cesta | `Simulator.tsx` |
| `simulador-opcoes-v1` | `sessionStorage` | Opções importadas de planilha (só nesta sessão) | `Simulator.tsx` |
| `renda-plus-modo` | `localStorage` | Modo claro ou escuro | `lib/modo.ts` |

Regras:
- Chaves existentes não devem ser renomeadas: renomear faz o usuário perder os dados salvos. Se for inevitável, migre os dados antes.
- A leitura do armazenamento é protegida: se não houver dado ou o acesso falhar, o padrão é usado e a página continua funcionando.
- Os dados ficam só no navegador. Limpar os dados do site apaga tudo.

## Fontes de dados externas

| Fonte | Uso | Módulo |
| --- | --- | --- |
| brapi (`brapi.dev`) | Cotação, nome, logo e histórico diário (candles e volume), numa única requisição a `/api/quote/{ticker}` com `range` e `interval` | `lib/brapi.ts` |
| Banco Central do Brasil | Referência da Selic (apenas link, sem consumo de API) | Explicações da seção de projeção |
| B3 Bora Investir | Referência de conceitos (apenas links) | Explicações de cada seção |

Token da brapi: opcional e digitado pelo próprio usuário no campo "Token brapi". Não deve ser gravado no código nem no repositório.

## Planilha de opções da B3

- O usuário importa um CSV ou planilha no simulador (`components/organisms/OptionsImport`).
- `lib/csv.ts` detecta o separador (`;` ou `,`) e lê o texto.
- `lib/planilhaOpcoes.ts` converte as linhas em opções, com prêmio, strike, vencimento e situação (ITM, ATM ou OTM, em relação à cotação).
- Os dados importados ficam só no `sessionStorage`. Ao fechar a aba, somem.

## Privacidade

- O aviso de que o conteúdo é educacional e não é recomendação de investimento fica no rodapé do `Layout`.
- Não enviar dados pessoais a serviços externos. As únicas chamadas de rede são para a brapi, com o ticker digitado.
