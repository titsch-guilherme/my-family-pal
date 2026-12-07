---
id: CODIGO-WEB-APP-MODULE-HOME
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-home` — Início

Remote Module Federation do web-app. Painel do dia da família. Origem: `01-requisitos-funcionais/05-design/prototipos (Main)`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listDayHighlights`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/day-highlight.ts`, porta `src/domain/day-highlight-repository.ts` |
| application | `src/application/list-day-highlights.ts` |
| adapters/outbound | `src/adapters/outbound/fake-day-highlight-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/HomePage.tsx`, `use-day-highlights.ts` |
| di | `src/di/home-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-home dev` (standalone em http://localhost:3103/app/home), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
