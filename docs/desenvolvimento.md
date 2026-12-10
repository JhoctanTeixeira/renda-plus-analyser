# 🛠️ Desenvolvimento

Última atualização: 2026-12-10

## ⌨️ Comandos

Rodar sempre dentro de `app/`:

```bash
npm install          # instala dependências (usa package-lock.json)
npm run dev          # 🚀 servidor de desenvolvimento (Vite)
npm run build        # 🏗️ verificação de tipos (tsc -b) e build de produção
npm run lint         # 🔍 oxlint, deve ficar sem avisos
npx vitest run       # 🧪 testes da lógica (101)
npm run preview      # 👀 serve o build de produção localmente
```

Antes de dar uma mudança por pronta: `npm run build`, `npm run lint` e `npx vitest run` passando, e conferência no navegador.

## 🧪 Testes

```mermaid
flowchart LR
    CODE["📐 lib/*.ts<br/>fórmulas e dados"]:::logic --> T["🧪 *.test.ts<br/>Vitest"]:::test
    T --> OK{"✅ passam?"}:::decide
    OK -- sim --> B["🏗️ build"]:::ok
    OK -- não --> FIX["🔧 corrigir antes de seguir"]:::warn

    classDef logic fill:#ea580c,stroke:#9a3412,color:#fff,stroke-width:2px
    classDef test fill:#7c3aed,stroke:#4c1d95,color:#fff,stroke-width:2px
    classDef decide fill:#facc15,stroke:#a16207,color:#111,stroke-width:2px
    classDef ok fill:#16a34a,stroke:#14532d,color:#fff,stroke-width:2px
    classDef warn fill:#dc2626,stroke:#7f1d1d,color:#fff,stroke-width:2px
```

- Os testes ficam ao lado do código, em `app/src/lib/*.test.ts`.
- Cobrem fórmulas (calculadora, projeção, Black-Scholes, Bollinger, operações e simulador), formatação, datas úteis e somas de dias, CSV e planilha, e as curvas dos modos do simulador.
- 👁️ Não há testes automáticos de interface. A conferência visual é feita no navegador (`npm run dev`), principalmente em gráficos, tabelas e controles.

## 🚀 Deploy (Netlify)

- A configuração está em `netlify.toml`, na raiz do repositório.
- Comando de build: `cd app && npm ci && npm run build`.
- Pasta publicada: `app/dist`.
- Versão do Node: 22 (o Vite 8 exige Node 20.19 ou mais novo).
- Redirecionamento: todo endereço vai para `index.html`, para que o acesso direto a `/operacoes`, `/opcoes` e `/projecao` funcione.
- O Netlify publica a branch `main`. Mudanças só na `develop` ou sem commit não aparecem no site.

## 🌿 Git e fluxo de publicação

- ✋ **Não commitar sem autorização explícita.** As alterações ficam na árvore de trabalho até o responsável liberar.
- Quando houver commit autorizado, ele vai na branch `develop`. Não commitar direto na `main`.
- Para publicar: `git checkout main && git merge develop && git push origin main`, depois atualizar a `develop` com a `main`.
- Não commitar `.env`, tokens nem `node_modules/` ou `dist/`.
- Mensagens de commit em português.

## 📚 Como documentar

Esta pasta é mantida junto com o código. Ao entregar uma mudança:
1. Atualize o documento afetado (veja o índice em [README.md](README.md)).
2. Troque a data em "Última atualização" do documento alterado.
3. Se a mudança for de fórmula, atualize [calculos.md](calculos.md) e o teste correspondente.
