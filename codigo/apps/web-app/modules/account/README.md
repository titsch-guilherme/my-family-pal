---
id: CODIGO-WEB-APP-MODULE-ACCOUNT
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-account` — Conta

Remote Module Federation do web-app. Preferências da conta e do perfil. Origem: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google`.

**Estado:** esqueleto — camadas criadas, um caso de uso (`listAccountPreferences`) com adaptador fake e uma página placeholder. O adaptador HTTP entra quando o contrato existir em `codigo/contratos`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/account-preference.ts`, porta `src/domain/account-preference-repository.ts` |
| application | `src/application/list-account-preferences.ts` |
| adapters/outbound | `src/adapters/outbound/fake-account-preference-repository.ts` |
| adapters/inbound | `src/adapters/inbound/ui/AccountPage.tsx`, `use-account-preferences.ts` |
| di | `src/di/account-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

Comandos: `pnpm --filter @mfp/web-app-account dev` (standalone em http://localhost:3101/app/account), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
