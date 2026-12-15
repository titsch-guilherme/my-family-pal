---
id: CODIGO-WEB-APP-MODULE-HOME
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-14
---

# `@mfp/web-app-home` — Início

Remote Module Federation do web-app. Primeira tela depois do login (módulo [07-inicio](../../../../../01-requisitos-funcionais/07-inicio/README.md)), desenhada pela tela aprovada [`inicio/Inicio`](../../../../../05-design/telas/3-aprovado/inicio/Inicio/README.md).

**Estado:** em implementação. Cada cartão consulta o módulo dono (`RN-INI-RESUMO-009`) e carrega ou falha sozinho (`RN-INI-RESUMO-007`); dispensas e atalhos são preferências do membro no servidor ([ADR-0070](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md)), lidas pelo store de `@mfp/web-navigation`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/greeting.ts`, `meals.ts`, `notices.ts`, `first-steps.ts`, `next-workout.ts`, `calendar.ts`; porta `home-gateway.ts` |
| adapters/outbound | `src/adapters/outbound/http-home-gateway.ts` (GetMyContext, ListPendingInvites, GetWeeklyMenu, GetWorkoutPlan, ListFamilyMembers, SearchRecipes, ListWorkouts); `fake-home-gateway.ts` só no build local (ADR-0067) |
| adapters/inbound | `src/adapters/inbound/ui/HomePage.tsx`, `home-state.ts` (uma consulta por cartão), `home.css` |
| di | `src/di/home-dependencies.tsx`, `local-adapters.local.ts` / `.release.ts` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Do shell o módulo recebe, por `useMainNavigation()`, os destinos lançados (sem o Assistente, nem o atalho nem o passo do assistente aparecem) e os atalhos a mostrar.

Comandos: `pnpm --filter @mfp/web-app-home dev` (standalone em http://localhost:3103/app/home), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
