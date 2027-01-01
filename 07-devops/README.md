---
id: DEVOPS-README
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/07-infraestrutura, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0002, ADR-0031, ADR-0032, ADR-0033, ADR-0034, ADR-0035, ADR-0036]
afeta: [codigo, codigo/infra, codigo/ambiente-local, .github]
atualizado: 2026-12-24
---

# 07-devops

Como o My Family Pal é **entregue e operado**: ambientes, pipelines, infraestrutura como código e operação. É nível 4 da hierarquia: deriva das decisões de [`03-arquitetura`](../03-arquitetura/README.md) (em especial [`07-infraestrutura`](../03-arquitetura/01-sistema/07-infraestrutura/README.md)) e não as contradiz.

| Pasta | Conteúdo |
|---|---|
| [`ambientes`](ambientes/README.md) | Matriz de ambientes (`local`, `dev`, `prod`, futuros `test`/`performance-test`), contas, domínios, dados, quem acessa, restrição do `dev`, orçamento, como adicionar um ambiente |
| [`ci-cd`](ci-cd/README.md) | Estrutura de `.github/workflows` (`ci-<componente>.yml`, `deploy-dev.yml`, `deploy-prod.yml`, reutilizáveis `_*.yml`), pipelines por tipo de artefato, mobile local e promoção dev → prod |
| [`infra-como-codigo`](infra-como-codigo/README.md) | AWS CDK: estrutura de `codigo/infra`, configuração por ambiente, bootstrap, ordem de deploy, nomes e tags |
| [`dominio-e-dns`](dominio-e-dns/README.md) | Registro do domínio no GoDaddy, gestão com o CLI `gddy` (e a skill para agentes), fronteira com a zona Route 53 do IaC, regras de consentimento |
| [`operacao`](operacao/README.md) | Monitoramento, dashboard de custos, incidentes, runbooks globais, backups e rotinas |

Resumo das decisões (todas `proposto`): contas AWS por ambiente ([ADR-0001](../03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md)), IaC com AWS CDK em TypeScript ([ADR-0008](../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md)), CI/CD com GitHub Actions + OIDC e aprovação manual para prod ([ADR-0009](../03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md)).

Decisões do responsável que valem para esta pasta (2026-12-07): região única **`us-east-1`** (PQ-067, [ADR-0002](../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md)); **AWS CDK** (PQ-106); AWS Budgets **`dev` US$ 40/mês e `prod` US$ 50/mês** (PQ-068); `dev` **só com contas Google convidadas**, com WAF/allowlist de IP opcional (PQ-073); **dashboard de custos** (PQ-038); CI só com o que **não depende de Mac nem de emulador/simulador**, testes com dispositivo e builds de loja **locais** com **evidência no PR**, **template de PR por aplicação** como Definition of Done ([ADR-0036](../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), proposto); **ambiente local completo** para mudanças transversais ([ADR-0035](../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md), proposto; [`codigo/ambiente-local`](../codigo/ambiente-local/README.md)).

## Toolchains fixados e jobs de CI do monorepo

Versões exatas por plataforma: [`09-modulos-e-camadas`](../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) (casa única). Todo job confere a versão do toolchain no início e falha se divergir (RNF-MANUT-011, RNF-COMPAT-007).

| Plataforma | Toolchain no CI | Fonte da versão | Instalação / cache |
|---|---|---|---|
| JS/TS (web, serviços, `api-agente`, contratos, pacotes) | Node 26.14.0 + pnpm 12.26.0 | `codigo/.nvmrc`, `packageManager` e `engines` de `codigo/package.json` | `pnpm install --frozen-lockfile` com o **lockfile único** `codigo/pnpm-lock.yaml`; cache do store do pnpm por hash do lockfile (ADR-0034) |
| Android | JDK 17+, Gradle 9.9.3 (wrapper), AGP 9.5.3, Kotlin 2.5.0 | wrapper e `gradle/libs.versions.toml` | Cache do Gradle; runner Linux, **sem emulador** (ADR-0031, ADR-0036); instrumentados e build de loja locais |
| iOS | Swift 6.4.3 (Xcode correspondente; 26.3+ para o MCP do Xcode) + XcodeGen 2.49+ | `.swift-version`; manifests com `swift-tools-version: 6.2`; `project.yml` | **Sem runner macOS** (ADR-0036): na CI Linux só regras, lint e pacotes compatíveis com Linux (imagem do Swift 6.4.3); `generate-project.sh` + `xcodebuild`, testes e build de loja são **locais** no Mac |

Jobs por caminho em `codigo/**` ([ADR-0030](../03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md)), cada um num `ci-<componente>.yml` ([ADR-0036](../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)); detalhe dos pipelines em [`ci-cd`](ci-cd/README.md):

| Caminho alterado | Job (workflow) | Observação |
|---|---|---|
| `codigo/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.nvmrc` | Todos os pacotes JS/TS | Mudança de base afeta o workspace inteiro |
| `codigo/contratos/**`, `codigo/pacotes/**` | O pacote alterado e seus dependentes (filtro do pnpm por dependentes) | Ex.: mudar `@mfp/web-networking` roda shell e todos os remotes |
| `codigo/apps/web-app/shell/**` | Build e testes do shell; contrato contra os remotes atuais | Deploy só do shell (`/app/`) |
| `codigo/apps/web-app/modules/<id>/**` | Build, testes e contrato **só desse remote** | **Deploy independente** em `/app/remotes/<id>/` + atualização do `config.json` do ambiente; shell e outros remotes não são republicados (ADR-0032) |
| `codigo/apps/web-admin-app/**`, `codigo/apps/landing-page/**` | Tipos, testes, checagem de arquitetura (`lint`), build Vite (a landing pré-renderiza) | Deploy do app |
| `codigo/servicos/servicos-cqrs/<servico>/**` | Testes (Vitest + `fastify.inject()`; adaptadores contra DynamoDB Local), contrato, bundle das funções `command-side`/`query-side` (`ci-servicos`) | `_template-servico` também roda (sem deploy) (ADR-0033) |
| `codigo/servicos/api-agente/**` | Testes com LLM `mock`, contrato, imagem de container (`ci-api-agente`) | Conferência do assistente com o modelo real em `dev`, feita à mão depois do deploy ([roteiro](../06-qualidade/avaliacao-do-assistente/README.md#roteiro-com-modelo-real-em-dev-adr-0085)) |
| `codigo/servicos/mcp-membros/**` | Paridade com os contratos, cliente MCP oficial com os serviços reais em memória, tokens recusados, pacote do Lambda (`ci-mcp-membros`) | Cliente de IA real em `dev` (manual) |
| `codigo/servicos/mcp-backoffice/**` | Paridade com os contratos, cliente MCP oficial com a API de gestão simulada, pacote do Lambda (`ci-mcp-backoffice`) | Cliente de IA real em `dev` (manual) |
| `codigo/apps/app-android/**` | Gradle: build, testes unitários, `verifyArchitecture`, Android Lint (`ci-app-android`) | Runner Linux, sem emulador; instrumentados locais com evidência no PR |
| `codigo/apps/app-ios/**` | Regras de dependência, lint, pacotes compatíveis com Linux (`ci-app-ios`) | Sem Mac na CI; `scripts/verify.sh` completo, geração do projeto, `xcodebuild` e simulador são locais com evidência no PR |
| `codigo/infra/**` | `cdk synth`/`cdk-nag`/`cdk diff` (`ci-infra`) | Ver [`infra-como-codigo`](infra-como-codigo/README.md) |
| `**/*.md`, `.github/**` | Links e front matter (`ci-docs`) | Templates de PR não têm front matter |

### Comandos de verificação (o mesmo que o CI roda)

Comandos reais da fundação (iteração 06); a CI executa os que não dependem de Mac nem de emulador/simulador, por caminho alterado; o desenvolvedor roda todos localmente antes do PR (os do iOS e os instrumentados só localmente, com evidência no PR).

| Escopo | Diretório | Comandos |
|---|---|---|
| Todo o JS/TS (web, serviços, contratos, pacotes) | `codigo/` | `pnpm install` (CI: `--frozen-lockfile`), `pnpm -r typecheck`, `pnpm -r test`, `pnpm -r lint` (checagens de arquitetura), `pnpm -r build` |
| Um pacote ou app JS/TS | `codigo/` | `pnpm --filter <pacote> typecheck\|test\|lint\|build` (ex.: `@mfp/web-app-shell`, `"./apps/web-app/**"`, `@mfp/web-admin-app`, `@mfp/landing-page`). Um script por comando: em `typecheck test`, o `test` vira argumento do `typecheck` e não roda. Vários de uma vez: `pnpm --filter <pacote> run "/^(typecheck\|test\|lint\|build)$/"` (sem as barras invertidas, que são só da tabela) |
| Serviço CQRS (cada lado) | `codigo/servicos/servicos-cqrs/<servico>/{command-side,query-side}` | `pnpm typecheck`, `pnpm test` (inclui o teste de arquitetura), `pnpm build` (bundle esbuild por função) |
| Android | `codigo/apps/app-android` | `./gradlew testDebugUnitTest testDevDebugUnitTest testMockDebugUnitTest testProdDebugUnitTest :core:common:test :core:config:test :core:contracts:test lintDebug :app:lintDevDebug verifyArchitecture :app:assembleDevDebug` (PR); `assembleProdDebug`/release no merge |
| iOS (local, Mac) | `codigo/apps/app-ios` | `scripts/verify.sh`; `scripts/generate-project.sh` (variável `XCODEGEN` aponta para o binário); `xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build`; testes no simulador pelo MCP do Xcode (`claude mcp add --transport stdio xcode -- xcrun mcpbridge`) ou `xcodebuild test` |
| Android instrumentado (local) | `codigo/apps/app-android` | Gradle Managed Devices (tarefa do grupo de dispositivos, a criar; um emulador por vez, com o `emulator-5554` desligado, `DEC-672`); `adb` para capturas e vídeo |
| Ambiente local | `codigo/` | `pnpm local:up`, `pnpm local:status`, `pnpm local:seed`, `pnpm local:down`, `pnpm --filter @mfp/ambiente-local test` ([`codigo/ambiente-local`](../codigo/ambiente-local/README.md)) |

Não há lint de estilo/formatação nos projetos JS/TS: `lint` é a checagem de arquitetura, porque o typescript-eslint não suporta o TypeScript 7 nativo (ADR-0034).

O que **não** entra aqui: runbooks de um único componente (ficam em `04-componentes/<componente>/docs/runbook`) e decisões estruturais (ficam em `03-arquitetura`). Código de infraestrutura fica em [`codigo/infra`](../codigo/infra/README.md).
