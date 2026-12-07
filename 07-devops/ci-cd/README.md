---
id: DEVOPS-CICD
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0004-frontends-estaticos-s3-cloudfront.md, 03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md, 03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md, 03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra, codigo/contratos]
atualizado: 2026-12-07
---

# CI/CD

Esboço dos pipelines por tipo de artefato. Orquestrador: **GitHub Actions** com **OIDC** para a AWS ([ADR-0009](../../03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md)). O monorepo (`codigo/`) dispara workflows por caminho.

## 1. Visão geral

```mermaid
flowchart LR
  PR["Pull request"] --> CHK["Checks por caminho:<br/>lint, testes, build,<br/>segurança, cdk diff"]
  CHK --> MERGE["Merge em main"]
  MERGE --> BUILD["Build único<br/>(artefatos versionados)"]
  BUILD --> DEV["Deploy dev<br/>(automático)"]
  DEV --> TEST["Fumaça + E2E<br/>+ avaliação do assistente"]
  TEST --> APPROVAL{"Aprovação manual<br/>(Environment prod)"}
  APPROVAL --> PROD["Deploy prod<br/>(gradual + rollback por alarme)"]
```

| Gatilho | O que roda |
|---|---|
| Pull request | Workflows dos caminhos alterados: lint, testes unitários, build, varredura de dependências e segredos, `cdk synth` + `cdk-nag` + `cdk diff` (role `mfp-ci-plan`) |
| Merge em `main` | Build único → deploy `dev` → testes → aguarda aprovação → deploy `prod` |
| Tag de release mobile | Pipelines de loja ([seção 3.4](#34-apps-móveis-android-e-ios)) |
| Agendado (semanal) | Detecção de drift em `prod`, atualização de dependências, varredura de vulnerabilidades |

## 2. Promoção dev → prod

- **Um artefato por commit**, promovido sem rebuild: bundle de frontend (`.zip`), pacote de cada função/imagem do agente (hash), `cdk.out`.
- `dev` recebe automaticamente; `prod` exige aprovação no GitHub Environment `prod` (revisor: responsável), com o change set do CloudFormation anexado ao resumo do run.
- Proteções da branch `main`: PR obrigatório, checks verdes, histórico linear.
- Janela de deploy em prod e congelamentos: a definir em [`operacao`](../operacao/README.md).

## 3. Pipelines por tipo de artefato

### 3.1 Frontends (`landing-page`, `web-app`, `web-admin-app`)

| Etapa | Detalhe |
|---|---|
| Build | `codigo/apps/<app>/**`: instalar (lockfile único, `--frozen-lockfile`), `typecheck`, `test`, `lint` (hoje = checagem de arquitetura, teste Vitest; sem ESLint por causa do TypeScript 7), `build` (Vite na landing — com pré-renderização — e no backoffice; webpack 5 + Module Federation no web-app, com um job por remote em `codigo/apps/web-app/modules/<id>` e deploy independente em `/app/remotes/<id>/` — [ADR-0032](../../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md), [`07-devops`](../README.md#toolchains-fixados-e-jobs-de-ci-do-monorepo)), testes de acessibilidade básicos |
| Artefato | `dist/` compactado, igual para todos os ambientes |
| Deploy | Role `mfp-ci-deploy` da conta: (1) `s3 sync` dos assets com hash, `Cache-Control: immutable`, sem `--delete`; (2) `index.html` e arquivos sem hash com `no-cache`; (3) `config.json` vem do IaC do ambiente; (4) invalidação só dos arquivos sem hash |
| Verificação | Synthetics/fumaça: `/`, `/app/`, `/.well-known/apple-app-site-association` retornam 200 com o tipo correto |
| Rollback | Republicar `index.html` da versão anterior (assets antigos ainda estão no bucket) |

Regras de cache e SPA fallback: [`frontends-s3-cloudfront.md`](../../03-arquitetura/01-sistema/07-infraestrutura/frontends-s3-cloudfront.md).

### 3.2 Serviços CQRS (`codigo/servicos/servicos-cqrs/<servico>`)

| Etapa | Detalhe |
|---|---|
| Build | Em cada lado: `pnpm typecheck`, `pnpm test` (domínio, casos de uso, HTTP com `app.inject()`, adaptadores DynamoDB com client mockado, teste de arquitetura), testes de contrato contra `codigo/contratos`, `pnpm build` (um bundle ESM por função com esbuild, alvo `node26`, arm64: `command-side`, `query-side` e projetores). O `_template-servico` roda tudo isso sem deploy |
| Deploy | Pilhas `mfp-<env>-svc-<servico>` via CDK com o artefato já empacotado |
| Prod | Alias `live` + deploy gradual (canário 10% por 5-10 min, depois 100%) com rollback automático por alarmes de erro/latência ([alertas](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md)) |
| Verificação | Verificação de saúde e fumaça de um command/query por serviço em `dev`. O `@mfp/service-kit` expõe `GET /health` em cada app; o caminho público (`/api/health` ou `/api/_health`) depende da colisão com o slug `health` do `servico-saude` (pergunta 3 de [`03-cqrs-e-eventos`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md#perguntas-em-aberto)) |

### 3.3 `api-agente`

Igual aos serviços, com duas diferenças:
- **Portão de qualidade do assistente**: o conjunto de avaliação de [`06-qualidade`](../../06-qualidade/README.md) roda em `dev` (respostas, escolha de ferramentas, confirmação de ações sensíveis, respeito às permissões do usuário). Regressão bloqueia a promoção.
- Artefato é uma imagem de container (AgentCore) ou pacote Lambda (plano B), conforme [ADR-0007](../../03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md); deploy gradual por versão/endpoint.

### 3.4 Apps móveis (Android e iOS)

| Etapa | Android (`codigo/apps/app-android`) | iOS (`codigo/apps/app-ios`) |
|---|---|---|
| PR | `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (+ Android Lint) | `scripts/verify.sh` (regras de módulos + `swift build`/`swift test` dos pacotes), `scripts/generate-project.sh` (o `.xcodeproj` não é versionado) e `xcodebuild` do esquema `MyFamilyPal-Dev` (runner macOS) |
| Variantes | dev (aponta para `dev.my-family-pal.com`) e prod | idem (esquemas/configurações) |
| Assinatura | Chave de upload em segredo do GitHub Environment; Play App Signing | Certificados/perfis via chave de API do App Store Connect (ex.: fastlane match) |
| Distribuição dev | Faixa de teste interno da Play Console ou Firebase App Distribution | TestFlight interno |
| Produção | Faixa de produção com lançamento escalonado | App Store com lançamento gradual (phased release) |
| Aprovação | Environment `prod` + revisão da loja | idem |
| Pós-release | Crashlytics e mapeamentos/dSYM enviados no build ([ADR-0012](../../03-arquitetura/01-sistema/02-decisoes-adr/0012-monitoramento-mobile-e-web.md)) | idem |

Os arquivos `/.well-known/assetlinks.json` e `apple-app-site-association` são publicados pelo pipeline da landing, com as impressões de certificado/IDs de cada variante (fonte: configuração por ambiente).

### 3.5 Infraestrutura (`codigo/infra`)

| Etapa | Detalhe |
|---|---|
| PR | Instalação congelada, testes de asserção, `cdk synth`, `cdk-nag`, `cdk diff` contra `dev` e `prod` (role `mfp-ci-plan`) publicado no PR. `codigo/infra` ainda não tem código nem está no workspace pnpm (pergunta 3 do [ADR-0034](../../03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md)); se entrar, usa `pnpm install --frozen-lockfile` como o resto do JS/TS |
| Merge | `cdk deploy` em `dev` a partir do `cdk.out` sintetizado no run |
| Prod | Aprovação manual com change sets visíveis; `cdk deploy` em `prod` do mesmo `cdk.out` |
| Organização | App `org` (conta `mfp-management`) em workflow separado, sempre com aprovação manual, inclusive para SCPs (primeiro `NonProd`, depois `Prod`) |
| Agendado | Drift detection semanal em `prod` |

Detalhes em [`infra-como-codigo`](../infra-como-codigo/README.md).

### 3.6 Contratos (`codigo/contratos`)

Validação de schema e checagem de compatibilidade (mudança incompatível em command/query/evento publicado falha o PR). Regras de versionamento: [`03-cqrs-e-eventos`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md). Flags: sincronização do catálogo `codigo/contratos/flags/flags.yaml` com o AppConfig ([ADR-0013](../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md)).

## 4. Segurança do pipeline

- OIDC com confiança restrita a repositório + branch/Environment; nenhuma access key AWS no GitHub.
- Segredos não AWS (assinatura mobile, chaves de loja) só em GitHub Environment secrets, nunca no repositório.
- Ações de terceiros fixadas por SHA; `permissions:` mínimas por job.
- Varreduras: dependências (Renovate ou Dependabot, a decidir — RNF-MANUT-007/012), segredos (secret scanning + push protection), SAST (CodeQL), `cdk-nag` para IaC.
- Logs do pipeline não imprimem tokens nem `config.json` de outros ambientes.

## Perguntas em aberto

1. Plano do GitHub (minutos de macOS para iOS entram no custo).
2. Ferramenta de assinatura/distribuição iOS (fastlane ou alternativa).
3. Política de janela de deploy em prod (ex.: não implantar sexta à noite).
