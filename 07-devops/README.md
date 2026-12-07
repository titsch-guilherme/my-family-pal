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
| iOS | Swift 6.4.3 (Xcode correspondente) + XcodeGen 2.49+ | `.swift-version`; manifests com `swift-tools-version: 6.2`; `project.yml` | Runner macOS; o job **gera o `.xcodeproj`** (`scripts/generate-project.sh`, não versionado) antes do `xcodebuild`; cache de `.build`/SwiftPM (ADR-0031) |

Jobs por caminho em `codigo/**` ([ADR-0030](../03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md)); detalhe dos pipelines em [`ci-cd`](ci-cd/README.md):

| Caminho alterado | Job | Observação |
|---|---|---|
| `codigo/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.nvmrc` | Todos os pacotes JS/TS | Mudança de base afeta o workspace inteiro |
| `codigo/contratos/**`, `codigo/pacotes/**` | O pacote alterado e seus dependentes (filtro do pnpm por dependentes) | Ex.: mudar `@mfp/web-networking` roda shell e todos os remotes |
| `codigo/apps/web-app/shell/**` | Build e testes do shell; contrato contra os remotes atuais | Deploy só do shell (`/app/`) |
| `codigo/apps/web-app/modules/<id>/**` | Build, testes e contrato **só desse remote** | **Deploy independente** em `/app/remotes/<id>/` + atualização do `config.json` do ambiente; shell e outros remotes não são republicados (ADR-0032) |
| `codigo/apps/web-admin-app/**`, `codigo/apps/landing-page/**` | Tipos, testes, checagem de arquitetura (`lint`), build Vite (a landing pré-renderiza) | Deploy do app |
| `codigo/servicos/servicos-cqrs/<servico>/**` | Testes (Vitest + `fastify.inject()`), contrato, bundle das funções `command-side`/`query-side` | `_template-servico` também roda (sem deploy) (ADR-0033) |
| `codigo/servicos/api-agente/**` | Testes, contrato, imagem de container | Portão de avaliação do assistente |
| `codigo/apps/app-android/**` | Gradle: build, testes unitários, `verifyArchitecture` (e Android Lint) | Runner Linux |
| `codigo/apps/app-ios/**` | `scripts/verify.sh` (regras + `swift build`/`swift test` dos pacotes), geração do projeto e `xcodebuild` | Runner macOS |
| `codigo/infra/**` | `cdk synth`/`cdk-nag`/`cdk diff` | Ver [`infra-como-codigo`](infra-como-codigo/README.md) |

### Comandos de verificação (o mesmo que o CI roda)

Comandos reais da fundação (iteração 06); o CI os executa por caminho alterado, e o desenvolvedor pode rodá-los localmente antes do PR.

| Escopo | Diretório | Comandos |
|---|---|---|
| Todo o JS/TS (web, serviços, contratos, pacotes) | `codigo/` | `pnpm install` (CI: `--frozen-lockfile`), `pnpm -r typecheck`, `pnpm -r test`, `pnpm -r lint` (checagens de arquitetura), `pnpm -r build` |
| Um pacote ou app JS/TS | `codigo/` | `pnpm --filter <pacote> typecheck\|test\|lint\|build` (ex.: `@mfp/web-app-shell`, `"./apps/web-app/**"`, `@mfp/web-admin-app`, `@mfp/landing-page`) |
| Serviço CQRS (cada lado) | `codigo/servicos/servicos-cqrs/<servico>/{command-side,query-side}` | `pnpm typecheck`, `pnpm test` (inclui o teste de arquitetura), `pnpm build` (bundle esbuild por função) |
| Android | `codigo/apps/app-android` | `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (PR); `assembleProdDebug`/release no merge |
| iOS | `codigo/apps/app-ios` | `scripts/verify.sh`; `scripts/generate-project.sh` (variável `XCODEGEN` aponta para o binário); `xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build` |

Não há lint de estilo/formatação nos projetos JS/TS: `lint` é a checagem de arquitetura, porque o typescript-eslint não suporta o TypeScript 7 nativo (ADR-0034).

O que **não** entra aqui: runbooks de um único componente (ficam em `04-componentes/<componente>/docs/runbook`) e decisões estruturais (ficam em `03-arquitetura`). Código de infraestrutura fica em [`codigo/infra`](../codigo/infra/README.md).
