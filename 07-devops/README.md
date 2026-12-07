---
id: DEVOPS-README
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/07-infraestrutura, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0031, ADR-0032, ADR-0033, ADR-0034]
afeta: [codigo, codigo/infra]
atualizado: 2026-12-07
---

# 07-devops

Como o My Family Pal é **entregue e operado**: ambientes, pipelines, infraestrutura como código e operação. É nível 4 da hierarquia: deriva das decisões de [`03-arquitetura`](../03-arquitetura/README.md) (em especial [`07-infraestrutura`](../03-arquitetura/01-sistema/07-infraestrutura/README.md)) e não as contradiz.

| Pasta | Conteúdo |
|---|---|
| [`ambientes`](ambientes/README.md) | Matriz de ambientes (`prod`, `dev`, futuros `test`/`performance-test`), contas, domínios, dados, quem acessa, como adicionar um ambiente |
| [`ci-cd`](ci-cd/README.md) | Pipelines por tipo de artefato (frontends, serviços, agente, mobile, IaC, contratos) e promoção dev → prod |
| [`infra-como-codigo`](infra-como-codigo/README.md) | AWS CDK: estrutura de `codigo/infra`, configuração por ambiente, bootstrap, ordem de deploy, nomes e tags |
| [`operacao`](operacao/README.md) | Monitoramento, incidentes, runbooks globais, backups e rotinas |

Resumo das decisões (todas `proposto`): contas AWS por ambiente ([ADR-0001](../03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md)), IaC com AWS CDK em TypeScript ([ADR-0008](../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md)), CI/CD com GitHub Actions + OIDC e aprovação manual para prod ([ADR-0009](../03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md)).

## Toolchains fixados e jobs de CI do monorepo

Versões exatas por plataforma: [`09-modulos-e-camadas`](../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) (casa única). Todo job confere a versão do toolchain no início e falha se divergir (RNF-MANUT-011, RNF-COMPAT-007).

| Plataforma | Toolchain no CI | Fonte da versão | Instalação / cache |
|---|---|---|---|
| JS/TS (web, serviços, `api-agente`, contratos, pacotes) | Node 26.14.0 + pnpm 12.26.0 | `codigo/.nvmrc`, `packageManager` e `engines` de `codigo/package.json` | `pnpm install --frozen-lockfile` com o **lockfile único** `codigo/pnpm-lock.yaml`; cache do store do pnpm por hash do lockfile (ADR-0034) |
| Android | JDK 17+, Gradle 9.9.3 (wrapper), AGP 9.5.3, Kotlin 2.5.0 | wrapper e `gradle/libs.versions.toml` | Cache do Gradle; runner Linux (ADR-0031) |
| iOS | Swift 6.4.3 (Xcode correspondente) | `.swift-version`; manifests com `swift-tools-version: 6.2` | Runner macOS; cache de `.build`/SwiftPM (ADR-0031) |

Jobs por caminho em `codigo/**` ([ADR-0030](../03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md)); detalhe dos pipelines em [`ci-cd`](ci-cd/README.md):

| Caminho alterado | Job | Observação |
|---|---|---|
| `codigo/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.nvmrc` | Todos os pacotes JS/TS | Mudança de base afeta o workspace inteiro |
| `codigo/contratos/**`, `codigo/pacotes/**` | O pacote alterado e seus dependentes (filtro do pnpm por dependentes) | Ex.: mudar `@mfp/web-networking` roda shell e todos os remotes |
| `codigo/apps/web-app/shell/**` | Build e testes do shell; contrato contra os remotes atuais | Deploy só do shell (`/app/`) |
| `codigo/apps/web-app/modules/<id>/**` | Build, testes e contrato **só desse remote** | **Deploy independente** em `/app/remotes/<id>/` + atualização do `config.json` do ambiente; shell e outros remotes não são republicados (ADR-0032) |
| `codigo/apps/web-admin-app/**`, `codigo/apps/landing-page/**` | Build Vite, testes | Deploy do app |
| `codigo/servicos/servicos-cqrs/<servico>/**` | Testes (Vitest + `fastify.inject()`), contrato, bundle das funções `command-side`/`query-side` | `_template-servico` também roda (sem deploy) (ADR-0033) |
| `codigo/servicos/api-agente/**` | Testes, contrato, imagem de container | Portão de avaliação do assistente |
| `codigo/apps/app-android/**` | Gradle: lint, testes, teste de arquitetura, build | Runner Linux |
| `codigo/apps/app-ios/**` | SwiftPM/`xcodebuild`: testes, verificação de grafo/imports, build | Runner macOS |
| `codigo/infra/**` | `cdk synth`/`cdk-nag`/`cdk diff` | Ver [`infra-como-codigo`](infra-como-codigo/README.md) |

O que **não** entra aqui: runbooks de um único componente (ficam em `04-componentes/<componente>/docs/runbook`) e decisões estruturais (ficam em `03-arquitetura`). Código de infraestrutura fica em [`codigo/infra`](../codigo/infra/README.md).
