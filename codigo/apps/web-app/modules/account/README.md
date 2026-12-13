---
id: CODIGO-WEB-APP-MODULE-ACCOUNT
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-09
---

# `@mfp/web-app-account` — Conta

Remote Module Federation do web-app: entrada após o login, termos e conta (`01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google`), contra o `servico-identidade-familia`.

| Rota | Tela | RF |
|---|---|---|
| `/account/start` | sem tela: GetMyContext decide termos, criar família ou início | RF-IDF-AUTH-005 |
| `/account/terms` | Termos de Uso e Política de Privacidade; aceitar cria a conta (RegisterUserAccount com a versão) | RF-IDF-AUTH-011 |
| `/account/profile` | perfil sem família (sair, excluir conta); com família, redireciona ao perfil de membro do módulo family | RF-IDF-AUTH-008, RF-IDF-AUTH-010 |

O login (`/auth/sign-in`, RF-IDF-AUTH-009) fica no shell, que volta para `/account/start` quando não há `returnTo`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/account.ts`, porta `src/domain/account-gateway.ts` |
| application | `src/application/account-use-cases.ts` |
| adapters/outbound | `http-account-gateway.ts`, `fake-account-gateway.ts` (só no build local, por `src/di/local-adapters.local.ts`; ADR-0067) |
| adapters/inbound | `src/adapters/inbound/ui/` |
| di | `src/di/account-dependencies.tsx` |

Comandos: `pnpm --filter @mfp/web-app-account dev` (standalone em http://localhost:3101/app/account), `build`, `test`, `typecheck`.
