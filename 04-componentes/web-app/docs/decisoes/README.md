---
id: COMP-WEB-APP-DOCS-DECISOES
status: rascunho
deriva_de: [04-componentes/web-app, 03-arquitetura/02-por-componente/web-app]
afeta: [web-app]
atualizado: 2026-12-07
---

# decisoes — web-app

Decisões locais de implementação que não afetam outros componentes. Decisões que afetam mais de um componente são ADRs em `03-arquitetura/01-sistema/02-decisoes-adr`.

| Data | Decisão | Motivo |
|---|---|---|
| 2026-12-07 | Config de webpack única em `codigo/apps/web-app/tooling/` (não é pacote do workspace); cada pacote declara as próprias dependências de build e a config as resolve a partir dele (`createRequire`) | Evitar duplicar config em 10 pacotes sem alterar `pnpm-workspace.yaml` |
| 2026-12-07 | Regras de dependência verificadas por um teste Vitest que varre imports (`tooling/check-architecture.ts`), não por ESLint | TypeScript 7 (nativo) ainda não expõe a API JS usada pelo typescript-eslint |
| 2026-12-07 | Remotes usam o runtime do Module Federation fornecido pelo shell em produção (`externalRuntime`/`provideExternalRuntime`) | `remoteEntry.js` de ~29 KB para ~9 KB gzip por remote |
| 2026-12-07 | Página standalone do remote só no build de development | Não publicar em produção uma página com sessão falsa e adaptadores fake |
| 2026-12-07 | Pacote extra `@mfp/web-runtime` (bootstrap e providers comuns) | Mesmo bootstrap no shell, nos 9 remotes standalone e no web-admin-app (a landing-page acabou não usando: não tem sessão; ver `codigo/apps/landing-page`) |
