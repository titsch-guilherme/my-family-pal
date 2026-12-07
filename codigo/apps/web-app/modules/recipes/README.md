---
id: CODIGO-WEB-APP-MODULE-RECIPES
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-recipes` — Receitas

Remote Module Federation do web-app. Receitas da família. Origem: `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listRecipes`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/recipe.ts`, porta `src/domain/recipe-repository.ts` |
| application | `src/application/list-recipes.ts` |
| adapters/outbound | `src/adapters/outbound/fake-recipe-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/RecipesPage.tsx`, `use-recipes.ts` |
| di | `src/di/recipes-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-recipes dev` (standalone em http://localhost:3105/app/recipes), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
