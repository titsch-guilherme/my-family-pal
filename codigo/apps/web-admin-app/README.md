---
id: CODIGO-APPS-WEB-ADMIN-APP
status: rascunho
deriva_de: [04-componentes/web-admin-app, ADR-0030, ADR-0032, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-admin-app]
atualizado: 2026-12-23
---

# web-admin-app (`@mfp/web-admin-app`)

Backoffice: SPA React 19 + Vite 8, monólito modular hexagonal (sem Module Federation). Ficha, URLs e links para requisitos e arquitetura: [`04-componentes/web-admin-app`](../../../04-componentes/web-admin-app/README.md); arquitetura detalhada: [`03-arquitetura/02-por-componente/web-admin-app`](../../../03-arquitetura/02-por-componente/web-admin-app/README.md).

- `src/app/` composição (bootstrap, rotas, layout, login) e `src/modules/{operator-access,users-families,catalog,assistant-monitoring}/` (camadas `domain`, `application`, `adapters`, `di`)
- `tests/` Vitest (unidade, componentes e `architecture.test.ts`)
- `tooling/check-architecture.ts` regras de dependência
- Scripts: `dev`, `build`, `preview`, `typecheck`, `test`, `lint` (arquitetura)
