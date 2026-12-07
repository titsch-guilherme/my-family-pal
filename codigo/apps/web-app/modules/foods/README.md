---
id: CODIGO-WEB-APP-MODULE-FOODS
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-foods` — Alimentos

Remote Module Federation do web-app. Catálogo de alimentos e macros por membro. Origem: `01-requisitos-funcionais/02-alimentacao/capacidades/{catalogo-de-alimentos,macros-por-membro}`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listFoods`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/food.ts`, porta `src/domain/food-repository.ts` |
| application | `src/application/list-foods.ts` |
| adapters/outbound | `src/adapters/outbound/fake-food-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/FoodsPage.tsx`, `use-foods.ts` |
| di | `src/di/foods-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-foods dev` (standalone em http://localhost:3104/app/foods), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
