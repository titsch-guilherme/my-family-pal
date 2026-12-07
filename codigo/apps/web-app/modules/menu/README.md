---
id: CODIGO-WEB-APP-MODULE-MENU
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-menu` — Cardápio

Remote Module Federation do web-app. Cardápio semanal da família. Origem: `01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listPlannedMeals`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/planned-meal.ts`, porta `src/domain/planned-meal-repository.ts` |
| application | `src/application/list-planned-meals.ts` |
| adapters/outbound | `src/adapters/outbound/fake-planned-meal-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/MenuPage.tsx`, `use-planned-meals.ts` |
| di | `src/di/menu-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-menu dev` (standalone em http://localhost:3106/app/menu), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
