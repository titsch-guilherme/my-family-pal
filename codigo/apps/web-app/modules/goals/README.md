---
id: CODIGO-WEB-APP-MODULE-GOALS
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-goals` — Objetivos

Remote Module Federation do web-app. Objetivos e progresso. Origem: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/{objetivos,progresso}`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listGoals`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/goal.ts`, porta `src/domain/goal-repository.ts` |
| application | `src/application/list-goals.ts` |
| adapters/outbound | `src/adapters/outbound/fake-goal-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/GoalsPage.tsx`, `use-goals.ts` |
| di | `src/di/goals-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-goals dev` (standalone em http://localhost:3108/app/goals), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
