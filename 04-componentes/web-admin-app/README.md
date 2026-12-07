---
id: COMP-web-admin-app
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-admin-app, 02-requisitos-nao-funcionais/02-por-componente/web-admin-app]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# web-admin-app

Backoffice de administração do My Family Pal (módulo 05 de RF), com pool/app client de identidade separado do app do cliente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (backoffice) |
| Stack | React 19.3.1 + TypeScript 7 + Vite 8.4.1 (SPA, monólito modular hexagonal, sem Module Federation); estáticos em S3 + CloudFront (distribuição própria) |
| Dono | A definir |
| Status | rascunho (fundação de código criada na iteração 06) |

## Requisitos de origem

- RF: `01-requisitos-funcionais/05-backoffice`
- RNF específicos do componente: seguranca, usabilidade-e-acessibilidade, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/web-admin-app`](../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/web-admin-app`](../../03-arquitetura/02-por-componente/web-admin-app/README.md)
- Código: [`codigo/apps/web-admin-app`](../../codigo/apps/web-admin-app/README.md) (esta pasta só tem documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://admin.my-family-pal.com` |
| dev | `https://admin.dev.my-family-pal.com` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Módulos

`users-families`, `catalog` e `assistant-monitoring` (internos à SPA). Catálogo canônico e regras de dependência: [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md); decisão: [ADR-0032](../../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md).

## Comandos (a partir de `codigo/`, com Node 26.14.0 e pnpm)

| Comando | Para quê |
|---|---|
| `pnpm install` | instala o workspace |
| `pnpm --filter @mfp/web-admin-app dev` | dev server em `http://localhost:3200` (config de `public/config.json`: `auth.mode = dev`, adaptadores fake) |
| `pnpm --filter @mfp/web-admin-app typecheck` / `test` / `lint` | tipos / Vitest / checagem de arquitetura |
| `pnpm --filter @mfp/web-admin-app build` / `preview` | build de produção em `dist/` / servir o build em `http://localhost:3201` |

Para rodar contra um serviço local em vez dos fakes: desligue `dev.fakeAdapters` no `public/config.json` e use `VITE_ADMIN_API_PROXY=http://localhost:<porta> pnpm --filter @mfp/web-admin-app dev` (encaminha `/api` ao serviço).

## Notas

Invariante: backoffice em React (`AGENTS.md`, seção 1).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
