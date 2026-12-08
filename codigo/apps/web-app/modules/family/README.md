---
id: CODIGO-WEB-APP-MODULE-FAMILY
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [web-app]
atualizado: 2026-12-07
---

# `@mfp/web-app-family` — Família

Remote Module Federation do web-app: família, membros, dependentes e convites (`01-requisitos-funcionais/01-identidade-e-familia/capacidades/{gestao-de-familia,cadastro-de-membros,convites}`). É o **fluxo de exemplo ponta a ponta** da fundação.

| Camada | Arquivo | Papel |
|---|---|---|
| domain | `src/domain/family-member.ts` | `FamilyMember`, `sortMembers`, `initialsOf` (regras puras) |
| domain (porta) | `src/domain/family-repository.ts` | `FamilyRepository.listMembers()` |
| application | `src/application/list-family-members.ts` | `createListFamilyMembers({ repository })` → `{ members, activeCount, pendingCount }` |
| adapters/outbound | `src/adapters/outbound/http-family-repository.ts` | `GET /api/family/v1/queries/ListFamilyMembers` via `query()` de `@mfp/web-networking` (DTO provisório até o schema em `codigo/contratos/family`) |
| adapters/outbound | `src/adapters/outbound/fake-family-repository.ts` | dados fictícios (dev/standalone/testes) |
| adapters/inbound | `src/adapters/inbound/ui/` | `useFamilyMembers` (TanStack Query), `FamilyMembersPage`, `AcceptInvitePage` (placeholder de `/app/invite/:token`, ADR-0023) |
| di | `src/di/family-dependencies.tsx` | escolhe HTTP ou fake pela flag `dev.fakeAdapters` e cria os casos de uso |
| contrato | `src/module.tsx` | `FeatureModule<'family'>` com montagens `family` e `invite` |

Comandos: `pnpm --filter @mfp/web-app-family dev` (standalone em http://localhost:3102/app/family; manifest em `/app/remotes/family/mf-manifest.json`), `build`, `test`, `typecheck`.
