# Desenvolvimento

Última atualização: 2026-12-10

## Comandos

Rodar sempre dentro de `app/`:

```bash
npm install          # instala dependências (usa package-lock.json)
npm run dev          # servidor de desenvolvimento (Vite)
npm run build        # verificação de tipos (tsc -b) e build de produção
npm run lint         # oxlint, deve ficar sem avisos
npx vitest run       # testes das fórmulas e da lógica
npm run preview      # serve o build de produção localmente
```

Antes de considerar uma mudança pronta: `npm run build`, `npm run lint` e `npx vitest run` passando.

## Testes

- Os testes ficam ao lado do código em `app/src/lib/*.test.ts`.
- Cobrem fórmulas (calculadora, projeção, Black-Scholes, Bollinger, operações), formatação (`numbers`), datas úteis, CSV e planilha, e as escalas do gráfico.
- Não há testes automáticos de interface ainda. A conferência visual é feita no navegador (`npm run dev`), principalmente em gráficos e tabelas.

## Deploy (Netlify)

- A configuração está em `netlify.toml`, na raiz do repositório.
- Comando de build: `cd app && npm ci && npm run build`.
- Pasta publicada: `app/dist`.
- Versão do Node: 22 (o Vite 8 exige Node 20.19 ou mais novo).
- O Netlify publica a branch `main`. Mudanças que estão só na `develop` ou sem commit não aparecem no site.

## Git e fluxo de publicação

- Commits sempre na branch `develop`. Não commitar direto na `main`.
- Para publicar: `git checkout main && git merge develop && git push origin main`, depois atualizar a `develop` com a `main`.
- Não commitar `.env`, tokens nem `node_modules/` ou `dist/`.
- Mensagens de commit em português.

## Como documentar

Esta pasta é mantida junto com o código. Ao entregar uma mudança:
1. Atualize o documento afetado (veja o índice em `docs/README.md`).
2. Troque a data em "Última atualização" do documento alterado.
3. Se a mudança for de fórmula, atualize `calculos.md` e o teste correspondente.
