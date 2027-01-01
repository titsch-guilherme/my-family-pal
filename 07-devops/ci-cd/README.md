---
id: DEVOPS-CICD
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0004-frontends-estaticos-s3-cloudfront.md, 03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md, 03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md, 03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md, 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md]
afeta: [.github, landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra, codigo/contratos]
atualizado: 2027-01-01
---

# CI/CD

Pipelines do monorepo `codigo/`. Orquestrador: **GitHub Actions** com **OIDC** para a AWS ([ADR-0009](../../03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md)). Estrutura de `.github/workflows`, templates de PR e testes locais: [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto). Lista dos arquivos: [`.github/workflows/README.md`](../../.github/workflows/README.md).

> **Estado (2026-12-12):** ativos `ci-docs.yml` e os workflows da infraestrutura: `ci-infra.yml`, `_cdk-deploy.yml`, `deploy-dev.yml`, `deploy-prod.yml` e `deploy-platform.yml` (seção 3.5). Tudo o que fala com a AWS espera as roles de CI existirem (variável `MFP_CI_AWS_READY=true`, seção 5.1). Os demais `ci-*.yml` seguem planejados.

**Decisão do responsável (2026-12-07):** a CI roda só o que **não depende de Mac nem de emulador/simulador**; testes com dispositivo, builds iOS e builds de loja rodam **localmente**, com **evidência anexada ao PR**; todo PR segue o **template da aplicação** (Definition of Done).

## 1. Visão geral

```mermaid
flowchart LR
  DEV["Máquina do desenvolvedor<br/>ambiente local (ADR-0035)<br/>emulador/simulador, Mac"] -->|evidência anexada| PR["Pull request<br/>(template da aplicação)"]
  PR --> CHK["ci-*.yml por componente<br/>runner Linux"]
  CHK --> MERGE["Merge em main"]
  MERGE --> BUILD["deploy-dev.yml:<br/>build único por SHA"]
  BUILD --> DEVENV["Deploy dev<br/>(só o que mudou)"]
  DEVENV --> G2["G2: fumaça, E2E do MCP;<br/>assistente conferido à mão"]
  G2 --> APPROVAL{"deploy-prod.yml:<br/>aprovação manual<br/>(Environment prod)"}
  APPROVAL --> PROD["Deploy prod<br/>(mesmos artefatos, canário + rollback)"]
  DEV -.->|"apps móveis: build de loja local"| STORES["Play Console (faixa interna)<br/>TestFlight"]
```

| Gatilho | Workflow | O que roda |
|---|---|---|
| Pull request para `main` | `ci-<componente>.yml` | Um job só, `resultado` (check obrigatório), olha os caminhos que mudaram e roda as verificações do componente (`DEC-1691` e `DEC-1692`). `ci-infra` e `ci-app-android` mantêm os jobs `changes` e de verificação separados |
| Push em `main` (merge) | `deploy-dev.yml` + os `ci-<componente>.yml` que ele não chama | Mesmas verificações; build único; deploy em `dev`; portão G2. `ci-servicos`, `ci-api-agente`, `ci-mcp-backoffice`, `ci-mcp-membros`, `ci-web-app`, `ci-web-admin-app` e `ci-landing-page` rodam só dentro do `deploy-dev`, para não ocupar a fila de runners duas vezes no mesmo SHA (`DEC-1650`); por isso o filtro de caminhos do `deploy-dev` cobre os delas e os arquivos de fora que o código, o build e os testes delas leem (catálogos de `_artefatos`, carga de alimentos, logotipo, CSS dos componentes). Regra geral (`DEC-2680`): o deploy só roda quando o merge muda o que vai a `dev`. Ficam de fora o catálogo de textos (o que vai a `dev` lê os arquivos gerados dele), os dados de exemplo, os testes, os `.md` e os arquivos dos apps nativos que só testes leem; as suítes que os leem rodam no PR e de novo no deploy seguinte |
| Manual, com o SHA aprovado em `dev` | `deploy-prod.yml` | Aprovação no Environment `prod`; deploy dos mesmos artefatos |
| Agendado (`schedule` nos workflows existentes) | `ci-infra.yml` | `cdk drift` de `dev` (semanal; seção 3.5) |
| Release mobile | — (local) | Build de loja assinado e envio à faixa interna/TestFlight a partir da máquina do desenvolvedor (seção 3.4) |

## 2. Estrutura de `.github/workflows`

| Arquivo | Caminhos | Runner | Resumo |
|---|---|---|---|
| `ci-web-app.yml` | `codigo/apps/web-app/**`, `codigo/pacotes/web-*/**`, `codigo/pacotes/ui-web/**`, `codigo/contratos/**`, base | Linux | Shell, todos os remotes e os pacotes web num **job só** (`DEC-1691`); seção 3.1 |
| `ci-web-admin-app.yml` | `codigo/apps/web-admin-app/**` + pacotes web, contratos, base | Linux | Seção 3.1 |
| `ci-landing-page.yml` | `codigo/apps/landing-page/**` + pacotes web, base | Linux | Seção 3.1 |
| `ci-app-android.yml` | `codigo/apps/app-android/**`, `codigo/contratos/**`, `01-requisitos-funcionais/_artefatos/**` (na `main`, a mesma lista em `on.push.paths`) | Linux | Seção 3.4 (sem emulador). Na `main`, uma execução roda e só a mais nova espera |
| `ci-app-ios.yml` | `codigo/apps/app-ios/**` | Linux | Seção 3.4 (sem Mac) |
| `ci-servicos.yml` | `codigo/servicos/servicos-cqrs/**`, `codigo/pacotes/service-kit/**`, `codigo/contratos/**`, base | Linux + DynamoDB Local | Todos os lados de todos os serviços num **job só** (`DEC-1691`); seção 3.2 |
| `ci-api-agente.yml` | `codigo/servicos/api-agente/**`, `service-kit`, contratos, base, e os destinos do web-app (`web-navigation`, `infra/envs`) | Linux | Seção 3.3 |
| `ci-mcp-backoffice.yml` | `codigo/servicos/mcp-backoffice/**`, serviços, `service-kit`, contratos, base | Linux | Typecheck, test e pacote do Lambda |
| `ci-mcp-membros.yml` | `codigo/servicos/mcp-membros/**`, `api-agente`, serviços, `service-kit`, contratos, base | Linux | Typecheck, test e pacote do Lambda |
| `ci-contratos.yml` | `codigo/contratos/**` | Linux | Seção 3.6. Na `main`, só quando um caminho do filtro muda (`on.push.paths`); uma execução roda e só a mais nova espera (`DEC-1693`) |
| `ci-infra.yml` | `codigo/infra/**` | Linux | Seção 3.5. Na `main`, só quando um caminho do filtro muda (`on.push.paths`); uma execução roda e só a mais nova espera (`DEC-1693`) |
| `ci-docs.yml` | `**/*.md`, `.github/**` | Linux | Links relativos e front matter (templates de PR são exceção). Na `main`, uma execução roda e só a mais nova espera (`DEC-1693`) |
| `deploy-dev.yml` | push em `main` | Linux | Seção 4 |
| `deploy-prod.yml` | manual | Linux | Seção 4 |
| `deploy-platform.yml` | manual | Linux | Apps `org` (conta de gerenciamento) e `platform` (`mfp-security`, `mfp-shared`): synth, diff no resumo e deploy com aprovação no Environment `org` ou `platform` (seção 3.5) |
| `publicar-carga.yml` | manual | Linux | Gera e grava no bucket de cargas da `mfp-shared` os arquivos grandes dos catálogos base (ADR-0074), com aprovação no Environment `platform` |
| `_node.yml`, `_cdk-deploy.yml`, `_frontend-deploy.yml` | reutilizáveis (`workflow_call`) | Linux | Setup Node/pnpm e tarefas; deploy CDK; deploy de frontend |

"Base" = `codigo/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.nvmrc`, `.npmrc` (disparam todos os workflows JS/TS). Além da pasta do componente, o filtro de cada suíte cita os arquivos de fora que o código, o build e os testes dela leem (catálogos de `_artefatos`, carga de alimentos, tokens, CSS dos componentes, logotipo, versão dos termos dos apps), e o `ci-mcp-backoffice` cita as rotas do `api-agente`, de onde tira as operações já servidas; quem passa a ler um arquivo novo de fora o põe no filtro da suíte e, se ele muda o que vai a `dev`, no do `deploy-dev` (se o que vai a `dev` passar a ler um caminho excluído pela `DEC-2680`, a exclusão sai). O filtro de caminho fica num passo do job `resultado` (num job `changes` no `ci-infra` e no `ci-app-android`), e não em `on.paths`, para que o `resultado` sempre reporte; a proteção de `main` exige só os `resultado`. Regras comuns (permissões mínimas, ações fixadas por SHA, toolchain conferido no início, concorrência): [ADR-0036 §2](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md#2-regras-comuns-a-todos-os-workflows).

## 3. Pipelines por tipo de artefato

### 3.1 Frontends (`landing-page`, `web-app`, `web-admin-app`)

| Etapa | Detalhe |
|---|---|
| CI (PR) | Via `_node.yml`: `pnpm install --frozen-lockfile`, `typecheck`, `test` (Vitest + axe), `lint` (checagem de arquitetura; sem ESLint por causa do TypeScript 7), `build` (Vite na landing — com pré-renderização — e no backoffice; webpack 5 + Module Federation no web-app). No `ci-web-app.yml`, um job só (`resultado`) olha os caminhos e roda o **shell, todos os remotes** (`codigo/apps/web-app/modules/<id>`) e os pacotes web, um depois do outro; um pacote que falha não esconde os outros. Cada remote verifica o contrato (`assertFeatureModule`) e o orçamento de bundle; E2E headless com shell e remotes buildados, incluindo remote fora do ar ([ADR-0032](../../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md)) |
| Artefato | `dist/` compactado por app/remote, gerado uma vez no `deploy-dev.yml` e guardado por SHA |
| Deploy | `_frontend-deploy.yml` com a role `mfp-ci-deploy` da conta: (1) `s3 sync` dos assets com hash, `Cache-Control: immutable`, sem `--delete`; (2) `index.html` e arquivos sem hash com `no-cache`; (3) `config.json` vem do IaC do ambiente; (4) invalidação só dos arquivos sem hash. Remote do `web-app` tem **deploy independente** em `/app/remotes/<id>/` + atualização do `config.json`; shell e outros remotes não são republicados |
| Verificação | Fumaça: `/`, `/app/`, `/app/any-route`, `/.well-known/apple-app-site-association` e `assetlinks.json` retornam 200 com o tipo correto; E2E web (Playwright) no G2 |
| Rollback | Republicar `index.html` (ou `config.json` do remote) da versão anterior; os assets antigos continuam no bucket |
| Local | Capturas de mudança visual e E2E de mudança transversal no ambiente local, anexados ao PR |

Regras de cache e SPA fallback: [`frontends-s3-cloudfront.md`](../../03-arquitetura/01-sistema/07-infraestrutura/frontends-s3-cloudfront.md). GA4 com consentimento nos três frontends: configurado por ambiente no `config.json` (RNF-OBS-009, RNF-PRIV-014).

### 3.2 Serviços CQRS (`codigo/servicos/servicos-cqrs/<servico>`)

| Etapa | Detalhe |
|---|---|
| CI (PR) | `ci-servicos.yml`, um job só (`resultado`) com o `command-side`, o `query-side` e o `shared` de cada serviço, o `service-kit` e o `admin-kit`: `typecheck`; `test` (domínio, casos de uso, HTTP com `app.inject()`, teste de arquitetura); integração dos adaptadores DynamoDB contra o **DynamoDB Local** como *service container* do job; contrato do provedor contra `codigo/contratos`; cobertura do domínio; `build` (um bundle ESM por função com esbuild, alvo `node26`, arm64: `command-side`, `query-side` e projetores). O `_template-servico` roda tudo isso sem deploy |
| Deploy | Pilhas `mfp-<env>-svc-<servico>` via `_cdk-deploy.yml` com o bundle já gerado |
| Prod | Alias `live` + deploy gradual (canário 10% por 5-10 min, depois 100%) com rollback automático por alarmes de erro/latência ([alertas](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md)) |
| Verificação | Saúde e fumaça de um command/query por serviço em `dev`. O `@mfp/service-kit` expõe `GET /health` em cada app; o caminho público (`/api/health` ou `/api/_health`) depende da colisão com o slug `health` do `servico-saude` (PQ-142) |
| Local | Fluxos entre serviços (command → evento → projeção → query) no ambiente local, anexados ao PR quando a mudança é transversal |

### 3.3 `api-agente`

Igual aos serviços, com três diferenças:
- **CI com LLM `mock`:** testes determinísticos da política do agente (filtro de ferramentas por papel, confirmação imposta pelo agente, propagação do token, limites) e contrato de cada ferramenta; build da imagem arm64 sem publicar.
- **E2E do MCP para membros** ([`codigo/e2e-channels`](../../codigo/e2e-channels/README.md)): job `e2e-mcp` do `deploy-dev.yml`, depois da fumaça, quando o que ele percorre mudou desde o último `deploy-dev` que passou. Lê a chave de teste com a role `mfp-dev-ci-e2e` (`DEC-2454`).
- **Portão do assistente com o modelo real** ([`06-qualidade/avaliacao-do-assistente`](../../06-qualidade/avaliacao-do-assistente/README.md)): **nenhum workflow roda essa avaliação hoje**, nem no `deploy-dev.yml` nem agendada. As suítes da CI, também as que o `deploy-dev` chama, usam o LLM `mock`. Até existir a suíte C do [ADR-0085](../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md), de disparo manual, quem muda prompt, modelo ou ferramentas repete os pedidos à mão em `dev`, depois do deploy e antes de o SHA ir a `prod`, e escreve o resultado no PR. Nenhuma trava automática segura a promoção: uma garantia que falha a segura por regra, até ser explicada, e uma expectativa que falha só avisa (`IA-P-35`). O [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), ainda `proposto`, descreve essa avaliação como automática e semanal; nesse ponto vale o [ADR-0053](../../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md), aprovado depois.
- Artefato é uma imagem de container (AgentCore) ou pacote Lambda (plano B), conforme [ADR-0007](../../03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md); deploy gradual por versão/endpoint.

### 3.4 Apps móveis (Android e iOS)

| Etapa | Android (`codigo/apps/app-android`) | iOS (`codigo/apps/app-ios`) |
|---|---|---|
| CI (PR), runner Linux | `ci-app-android.yml`: `./gradlew testDebugUnitTest testDevDebugUnitTest testMockDebugUnitTest testProdDebugUnitTest :core:common:test :core:config:test :core:contracts:test lintDebug :app:lintDevDebug verifyArchitecture :app:assembleDevDebug` e `scripts/check-tests-ran.sh` (`testDevDebugUnitTest` sozinho só roda o `:app`). Erro do Lint falha; os que já existiam estão no `lint-baseline.xml` de cada módulo, que só diminui. **Sem emulador** | `ci-app-ios.yml`: só o que roda **sem Mac** — regras de dependência de `scripts/verify.sh`, validação do `project.yml`, lint de Swift (proposta) e pacotes compatíveis com Linux, se houver |
| Local (PR, evidência anexada) | Instrumentados em emulador com **Gradle Managed Devices** (API 30 e atual; celular, tablet, dobrável; um emulador por vez, com o `emulator-5554` desligado, `DEC-672`); `adb` para capturas, vídeo e App Links em `dev` | `scripts/verify.sh` completo, `generate-project.sh` + `xcodebuild` (`Dev`/`Prod`), Swift Testing e XCUITest no **simulador iOS 26** e no mais recente, pelo **MCP do Xcode** (`claude mcp add --transport stdio xcode -- xcrun mcpbridge`, Xcode 26.3+) ou `xcodebuild test` |
| Back-end dos testes locais | Ambiente local (`http://10.0.2.2:4000`) ou `dev` | Ambiente local (`http://localhost:4000`) ou `dev` |
| Variantes | dev (aponta para `dev.my-family-pal.com`) e prod; configuração local só de depuração (ADR-0035) | idem (esquemas/configurações) |
| Build de loja | **CI** (`android-release.yml`, ADR-0057): `bundleProdRelease` assinado com a chave de upload de prod (segredo do Environment `prod`, com aprovação); Play App Signing | **Local**: archive `Prod` assinado (certificados/perfis na Keychain; chave de API do App Store Connect com papel mínimo) |
| Distribuição | `dev`: **Firebase App Distribution** a cada merge na `main` (`android-release.yml`, ADR-0057). `prod`: AAB da CI enviado à Play Console (faixa interna → produção com lançamento escalonado) | **Manual**, do Mac: TestFlight interno → App Store com lançamento gradual |
| Aprovação | PR de release com evidências (portão G5) + revisão da loja | idem |
| Pós-release | Mapeamento enviado ao Crashlytics no build local ([ADR-0012](../../03-arquitetura/01-sistema/02-decisoes-adr/0012-monitoramento-mobile-e-web.md)) | dSYM enviado ao Crashlytics no build local |

Runbook da distribuição e das chaves: [`distribuicao-dos-apps.md`](distribuicao-dos-apps.md). App iOS de dev no Mac com Apple ID gratuito: [`app-ios-no-mac-com-apple-id-gratuito.md`](app-ios-no-mac-com-apple-id-gratuito.md). O iOS segue local até existir a conta Apple Developer (backlog EP-23). Não há `deploy-*.yml` para os apps. Os arquivos `/.well-known/assetlinks.json` e `apple-app-site-association` são publicados pelo pipeline da landing, com as impressões de certificado/IDs de cada variante (fonte: configuração por ambiente).

### 3.5 Infraestrutura (`codigo/infra`)

| Etapa | Detalhe |
|---|---|
| CI (PR) | `ci-infra.yml`: instalação congelada (`codigo/infra` está no workspace pnpm), typecheck, testes de asserção, `cdk synth` das apps de ambiente (`dev`), `org` e `platform` com IDs fictícios (`MFP_PLACEHOLDER_IDS=1`), `cdk-nag` dentro do synth de `org` e `platform`, e `cdk diff` contra `dev`, gerenciamento, `mfp-security` e `mfp-shared` (role `mfp-ci-plan` via OIDC), publicado como comentário no PR sem IDs de conta, e-mails nem IDs da organização. Setup comum na ação composta `.github/actions/infra-setup` |
| Merge | `deploy-dev.yml` sintetiza o `cdk.out` uma vez por SHA (de `dev` e, quando `envs/prod.ts` existir, de `prod`), guarda-o como artefato **cifrado** (tem IDs de conta e o repositório é público; chave `MFP_ARTIFACT_KEY`, 30 dias) e implanta em `dev` via `_cdk-deploy.yml` |
| Prod | `deploy-prod.yml`: aprovação manual com change sets visíveis; `cdk deploy` em `prod` do **mesmo** `cdk.out`. O SHA pedido tem de ter um `deploy-dev` com sucesso: se o topo da `main` só mudou o que não vai a `dev` (apps nativos, documentos, testes, catálogo de textos), promove-se o último SHA que tem, que implanta o mesmo código |
| Organização | Apps `org` e `platform` fora dos deploys de ambiente: `deploy-platform.yml` (`workflow_dispatch`) faz synth, mostra o `cdk diff` no resumo da execução e implanta depois da aprovação no Environment `org` (conta de gerenciamento) ou `platform` (`mfp-security`, `mfp-shared`). O primeiro `cdk import` e o bootstrap da conta de gerenciamento são manuais, com SSO ([`infra-como-codigo` §4.1](../infra-como-codigo/README.md#41-adoção-da-organização-criada-à-mão-e-ordem-de-deploy)). SCP/RCP sobem por estágio (`detached` → `nonprod` → `all`), cada um num PR com ok |
| Agendado | `cdk drift` semanal (`schedule` do `ci-infra.yml`), lido por `codigo/infra/scripts/drift-report.ts`; hoje só `dev`. Falha só com diferença real: o que a AWS devolve escrito de outro jeito não conta (`DEC-2463`). O resumo da execução diz também quantos recursos o CloudFormation não compara, por tipo |

Detalhes em [`infra-como-codigo`](../infra-como-codigo/README.md). Região única: `us-east-1` ([ADR-0002](../../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md)).

### 3.6 Contratos (`codigo/contratos`)

`ci-contratos.yml`: validação de schema, exemplos válidos/inválidos, checagem de compatibilidade contra `main` (mudança incompatível em command/query/evento publicado falha o PR) e cobertura do catálogo. Os consumidores (frontends, serviços, agente) rodam nos próprios workflows, que incluem `codigo/contratos/**`. Regras de versionamento: [`03-cqrs-e-eventos`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md). Flags: sincronização do catálogo `codigo/contratos/flags/flags.yaml` com o AppConfig ([ADR-0013](../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md)).

## 4. Promoção dev → prod

- **`deploy-dev.yml`** (push em `main`, Environment `dev`): `changes` desde o último deploy bem-sucedido → **build único** dos artefatos do SHA (bundles de frontend, bundles das funções, imagem do agente, `cdk.out`), guardados por SHA → infra e pilhas de serviço (`_cdk-deploy.yml`) → frontends (`_frontend-deploy.yml`) → `api-agente` → **G2**: hoje, fumaça (`smoke`) e E2E do servidor MCP dos membros (`e2e-mcp`). Integração e autorização, E2E web, segurança de borda e sintéticos são o alvo e ainda não rodam ali. A avaliação do assistente não é automática (seção 3.3). Só implanta o que mudou.
- **`deploy-prod.yml`** (manual, Environment `prod` com revisor obrigatório = responsável): recebe o SHA, confere que ele passou no G2, mostra os change sets do CloudFormation no resumo, implanta **os mesmos artefatos** (sem rebuild), deploy gradual com rollback por alarme e fumaça pós-deploy.
- **Nenhum mock sai da máquina ([ADR-0067](../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)):** `codigo/infra/scripts/verificar-sem-mock.ts` inspeciona o artefato gerado (Lambdas, `dist/` web, `cdk.out`, APK, AAB, `.ipa`) e reprova fakes, adaptadores em memória, sementes, identidade local, Lambda em modo local e, em prod, os interruptores do login de teste do ADR-0066 ligados. Roda no synth (cada `dist/` antes de virar asset, aspecto `NoLocalModeGuard`), no `deploy-dev` (cada `cdk.out` antes de cifrar), no `_cdk-deploy` (antes do `cdk deploy`, também em prod) e no `android-release` (APK de dev e AAB de prod). Para checar à mão: `node codigo/infra/scripts/verificar-sem-mock.ts --env prod <caminho>`.
- Proteções da branch `main` (ruleset `main-branch-ruleset`, `DEC-2000`): só muda por PR; o PR pede 1 approve do code owner (`.github/CODEOWNERS`, o responsável), e commit novo derruba o approve; sem force-push nem exclusão. O responsável é a única exceção, e só para mergear PR. Ainda não exigidos pelo ruleset: checks `resultado` verdes e histórico linear.
- Janela de deploy em prod e congelamentos: a definir em [`operacao`](../operacao/README.md) (PQ-089).

## 5. Segurança do pipeline

- OIDC com confiança restrita a repositório + branch/Environment; nenhuma access key AWS no GitHub.
- Sem segredos de assinatura mobile no GitHub enquanto o build de loja for local; quando houver segredos não AWS, só em GitHub Environment secrets, nunca no repositório.
- Ações de terceiros fixadas por SHA; `permissions:` mínimas por job.
- Varreduras: dependências (Renovate ou Dependabot, a decidir — PQ-160, RNF-MANUT-007/012), segredos (secret scanning + push protection), SAST (CodeQL, configuração padrão), `cdk-nag` para IaC.
- Logs do pipeline não imprimem tokens nem `config.json` de outros ambientes.
- Evidências anexadas aos PRs só com dados sintéticos (ADR-0036 §7).

### 5.1 Configuração do GitHub para a infraestrutura

| Item | Valor | Para quê |
|---|---|---|
| Segredo `MFP_DOTENV` | Conteúdo do `.env` da raiz (IDs de conta, OUs, Identity Center, e-mails) | Synth e diff com os valores reais; cada valor é mascarado nos logs |
| Segredo `MFP_ARTIFACT_KEY` | Senha aleatória longa | Cifra o `cdk.out` guardado entre o deploy de `dev` e o de `prod` |
| Variável `MFP_CI_AWS_READY` | `true` depois do passo 4 de [`infra-como-codigo` §4.1](../infra-como-codigo/README.md#41-adoção-da-organização-criada-à-mão-e-ordem-de-deploy) | Liga diff, drift e deploys |
| Environment `dev` | Sem revisor; só a branch `main` | Confiado pela `mfp-ci-deploy` da `mfp-dev` |
| Environment `prod` | Revisor obrigatório: responsável; só `main` | `mfp-ci-deploy` da `mfp-prod` |
| Environment `org` | Revisor obrigatório: responsável; só `main` | `mfp-ci-deploy` da conta de gerenciamento |
| Environment `platform` | Revisor obrigatório: responsável; só `main` | `mfp-ci-deploy` da `mfp-security` e da `mfp-shared` |

As roles são do baseline (StackSet `mfp-baseline`; na conta de gerenciamento, pilha `mfp-org-management`): `mfp-ci-plan` aceita PRs e `main`, com `ReadOnlyAccess` menos leituras de dados (DynamoDB, logs, Cognito, segredos, configuração de funções, parâmetros SSM fora da versão do bootstrap do CDK, que o `cdk diff` lê, traces do X-Ray, dados do RUM, objetos S3 fora dos assets do CDK) e sem assumir a role de lookup do CDK, que não tem essas negações (TRV-019 do code review cr01); `mfp-ci-deploy` aceita só o Environment da conta e só assume as roles do bootstrap do CDK.

### 5.2 Runners próprios na conta de dev (`DEC-1652`)

O GitHub roda no máximo 20 jobs ao mesmo tempo no repositório. Em 2026-12-24 havia 18 rodando e 311 na fila, e o `verify` do Android, com 9 min em média, é o mais longo: cinco deles ocupavam um quarto das vagas. A pilha `mfp-dev-ci-runners` tira esse job da fila do GitHub.

| Item | Como é |
|---|---|
| Quando liga | Uma função olha a fila a cada minuto e liga uma máquina por job à espera, até **6 ao mesmo tempo** (`DEC-1690`). Fila vazia, nenhuma máquina. Se uma máquina sai sem ter recebido job, passa a ligar uma por vez até o GitHub voltar a entregar (`DEC-2571`). Com 2, em 2026-12-24, 15 jobs chegaram a esperar mais de 1 hora |
| Máquina | EC2 spot de 8 vCPUs (sob demanda se faltar spot), Ubuntu 24.04. Roda **um** job e é apagada: nenhum job vê o que outro deixou |
| O que roda nela | Depende da variável ligada. Com `MFP_ANDROID_RUNNER`, só o `verify` do `ci-app-android.yml` nos PRs do próprio repositório. Com `MFP_CI_RUNNER` (`DEC-2571`), para quando o GitHub não entrega runner, todos os jobs dos `ci-*.yml`, nos PRs do próprio repositório e na `main`, com o `cdk diff` do `ci-infra`. Sempre nos runners do GitHub: o `drift` do `ci-infra`, os `deploy-*` com as suítes que eles chamam, e os PRs de fork |
| Ligar e desligar | Variável do repositório `MFP_ANDROID_RUNNER` ou `MFP_CI_RUNNER` com o valor `mfp-ci`. Sem elas, os jobs voltam aos runners do GitHub. Runbook em [`operacao` §3.4](../operacao/README.md#34-ligar-trocar-o-token-ou-desligar-os-runners-próprios) |
| Custo | US$ 0,16 a 0,27 por hora de máquina no spot de 2026-12-24, US$ 0,03 a 0,06 por job de 12 min (com o boot). Ficam sempre ligados, com o orçamento de `dev` em US$ 40 por mês (`DEC-1653`). O orçamento só avisa: seis máquinas ocupadas sem parar custam US$ 24 a 38 por dia, e nada no código limita o gasto. O gasto segue o número de jobs, não o de máquinas: no ritmo de 2026-12-24, só os PRs custam de US$ 4 a 5 por dia (estimativa), e um mês inteiro assim passa dos US$ 40. Passou do previsto, desligar pela variável |

**O repositório é público, e um job roda o código do PR.** Por isso: PR de fork vai sempre para os runners do GitHub, e a máquina recusa, antes do primeiro passo, um job de fork que peça o rótulo dela; a rede é separada e não aceita conexão de fora; a máquina não tem role da AWS; o usuário do job não tem `sudo` nem lê os metadados da instância. Workflow com segredo ou com OIDC não vai para esses runners sem uma decisão nova. A única exceção é o `diff` do `ci-infra`, com `MFP_CI_RUNNER` ligada (`DEC-2571`): ele leva o `MFP_DOTENV` e a role de leitura `mfp-ci-plan` para uma máquina que só roda aquele job.

## 6. Checagens locais do fluxo de trabalho

Ferramentas em [`_ferramentas/`](_ferramentas/), só com biblioteca padrão, para o trabalho no Mac (`AGENTS.md`, seção 7, regras 14 a 17). Origem: [análise de 2026-12-11](../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md), EP-22.

| Ferramenta | O que confere | Skill |
|---|---|---|
| `verificar_ambiente.sh [android\|ios\|web\|servicos\|docs]` | No Mac, a sessão está no clone principal e numa worktree de `.claude/worktrees/`; na nuvem, avisa se a área é de Mac (`DEC-792`); toolchain da área; hook ligado; lista de worktrees | `/iniciar-trabalho` |
| `verificar_merge.py todos --base <ref>` | Base contida, sem marcadores de conflito, nenhuma aprovação da base perdida nos `estado.json`; lista os arquivos gerados a regerar | `/merge-seguro` |
| `.githooks/pre-commit` | Recusa commit com marcador de conflito. Ligue uma vez por clone: `git config core.hooksPath .githooks` | `/merge-seguro` |

## Perguntas em aberto

1. ~~Plano do GitHub (minutos de macOS para iOS entram no custo).~~ Respondida em 2026-12-07: a CI não usa macOS.
2. Ferramenta de assinatura/distribuição local (fastlane, Gradle Play Publisher, Xcode Organizer) e quem guarda as chaves de upload (PQ-089; pergunta 4 do ADR-0036).
3. Política de janela de deploy em prod (ex.: não implantar sexta à noite) (PQ-089).
4. ~~Como executar a app `org`?~~ Proposta em 2026-12-12 (aguarda o ok do responsável): primeira vez manual com SSO (bootstrap e `cdk import`), depois `deploy-platform.yml` com aprovação no Environment `org`.
