---
id: CODIGO-WEB-APP-MODULE-WORKOUTS
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-workouts` — Treinos

Remote Module Federation do web-app. Exercícios e treinos. Origem: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listWorkouts`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/workout.ts`, porta `src/domain/workout-repository.ts` |
| application | `src/application/list-workouts.ts` |
| adapters/outbound | `src/adapters/outbound/fake-workout-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/WorkoutsPage.tsx`, `use-workouts.ts` |
| di | `src/di/workouts-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-workouts dev` (standalone em http://localhost:3107/app/workouts), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
