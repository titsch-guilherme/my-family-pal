---
id: COMP-web-admin-app
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-admin-app, 02-requisitos-nao-funcionais/02-por-componente/web-admin-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0021, ADR-0032]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# web-admin-app

Backoffice de administração do My Family Pal (módulo 05 de RF), com pool/app client de identidade separado do app do cliente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (backoffice) |
| Stack | React 19.3 + TypeScript 7 + Vite 8 (SPA, monólito modular hexagonal, sem Module Federation); estáticos em S3 + CloudFront (distribuição própria em `admin.`). Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | `users-families`, `catalog` e `assistant-monitoring` (internos à SPA, em `src/modules/<id>/`); pacotes `@mfp/web-*`, `@mfp/web-runtime`, `@mfp/ui`. Catálogo: [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#22-web-admin-app-backoffice); decisão: [ADR-0032](../../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md) |
| Dono | A definir |
| Status | rascunho — fundação de código criada (iteração 06): `users-families` com busca de famílias (HTTP + fake; contrato `AdminSearchFamilies` provisório), `catalog` e `assistant-monitoring` só com fakes; autorização por grupo do Cognito pendente |

## Requisitos de origem

- RF: `01-requisitos-funcionais/05-backoffice`
- RNF específicos do componente: segurança, usabilidade-e-acessibilidade, manutenibilidade (RNF-ADMIN-MANUT-001), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/web-admin-app`](../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/web-admin-app`](../../03-arquitetura/02-por-componente/web-admin-app/README.md); convenção das rotas administrativas (`Admin<Nome>`) em [`03-cqrs-e-eventos`, seção 2.2](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md#22-rotas-administrativas-backoffice)
- Código: [`codigo/apps/web-admin-app`](../../codigo/apps/web-admin-app/README.md) (esta pasta só tem documentação)

## Como rodar

A partir de `codigo/`, com Node 26.14.0 e pnpm 12:

| Comando | Para quê |
|---|---|
| `pnpm install` | instala o workspace |
| `pnpm --filter @mfp/web-admin-app dev` | dev server em `http://localhost:3200` (config de `public/config.json`: `auth.mode = dev`, adaptadores fake) |
| `pnpm --filter @mfp/web-admin-app typecheck` / `test` / `lint` | tipos / Vitest / checagem de arquitetura |
| `pnpm --filter @mfp/web-admin-app build` / `preview` | build de produção em `dist/` / servir o build em `http://localhost:3201` |

Para rodar contra um serviço local em vez dos fakes: desligue `dev.fakeAdapters` no `public/config.json` e use `VITE_ADMIN_API_PROXY=http://localhost:<porta> pnpm --filter @mfp/web-admin-app dev` (encaminha `/api` ao serviço). Mais no [runbook](docs/runbook/README.md).

## Qualidade, CI e ambiente local

Decisões de 2026-12-07 ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md); ADRs `proposto` até a revisão):

| Item | Valor |
|---|---|
| Região AWS | `us-east-1` (primária; ADR-0002 aprovado com a mudança) |
| Workflow de CI | `.github/workflows/ci-web-admin-app.yml`, com filtro de caminho em `codigo/apps/web-admin-app/**` e `codigo/pacotes/**` |
| O que a CI roda | typecheck, testes, checagem de arquitetura e build |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/web-admin-app.md` (Definition of Done do componente; todo PR segue o template) |
| Testado só localmente, com evidência no PR | verificação visual no navegador; anexar screenshots/relatório ao PR quando a tela mudar |
| Ambiente local | ambiente completo (serviços, dados e frontends) em [`codigo/ambiente-local`](../../codigo/ambiente-local/README.md) ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)), para mudanças transversais sem depender do `dev` |
| Analytics | Google Analytics 4 com consentimento (PQ-201; se o uso interno exige o banner: PQ-209) |
| Dashboard de custos | AWS e LLM (PQ-038): no backoffice ou num app de infra (PQ-198) |

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://admin.my-family-pal.com` |
| dev | `https://admin.dev.my-family-pal.com` |

Em dev, o painel é publicado pelo `deploy-dev` na pilha `mfp-dev-backoffice-web` (`DEC-1200`). Só entra quem o administrador da plataforma convidou.

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: backoffice em React (`AGENTS.md`, seção 1). Só chama a API administrativa na mesma origem (`admin.<domínio>/api`), nunca a API pública nem `/agent`.

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md): decisões locais de implementação
- [`docs/runbook`](docs/runbook/README.md): operação e desenvolvimento local

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/web-admin-app`](../../03-arquitetura/02-por-componente/web-admin-app/README.md) e do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md).
