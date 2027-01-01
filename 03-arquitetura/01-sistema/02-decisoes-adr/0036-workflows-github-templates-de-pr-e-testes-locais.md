---
id: ADR-0036
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md (ressalva dos itens 06 e 09; M-2, M-3, M-4, M-6), ADR-0009, ADR-0030, ADR-0031, ADR-0032, ADR-0033, ADR-0034, ADR-0035, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/compatibilidade]
afeta: [.github, codigo, landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra, codigo/contratos, 06-qualidade, 07-devops/ci-cd]
atualizado: 2027-01-01
---

# ADR-0036 — Estrutura de `.github/workflows`, templates de PR como Definition of Done e testes de dispositivo locais com evidência no PR

Relação: **detalha** o [ADR-0009](0009-ci-cd-github-actions-oidc.md) (GitHub Actions + OIDC, construir uma vez e promover) e **altera, por ora, o item 5** dele: os apps móveis não têm pipeline de loja na CI; build de loja, assinatura e distribuição passam a ser **locais**, na máquina do desenvolvedor (Mac para o iOS). Usa o [ADR-0035](0035-ambiente-local-completo.md) (ambiente local) para os testes que não rodam na CI. Estrutura de pastas da CI derivada do [ADR-0030](0030-codigo-em-pasta-raiz-codigo.md).

## Contexto

- Revisão do responsável (2026-12-07; [ata](../../../08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md)):
  - Itens 06 (versões mobile) e 09 (RNF), aprovados com ressalva: "por enquanto vamos executar os testes com emulador e simulador apenas localmente no ambiente do desenvolvimento e a CI manter os testes que não dependem de Mac ou do uso de emulador/simulador".
  - Item "06 · Qualidade" (M-2 a M-6): evidências dos testes com dispositivo **anexadas ao PR**; **template de PR por aplicação** seguido em todos os PRs como Definition of Done; **MCP do Xcode** (`claude mcp add --transport stdio xcode -- xcrun mcpbridge`) como estratégia de teste local de iOS; ambiente local completo (ADR-0035); **estrutura de `.github/workflows`** definida e propagada.
- A documentação anterior previa runner macOS para iOS (`scripts/verify.sh`, `xcodebuild`), instrumentados Android com Gradle Managed Devices no merge e pipelines de loja na CI ([`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md), [`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md)). Isso muda.
- Fatos técnicos que pesam:
  - O pacote `Core` do iOS declara plataformas Apple e tem alvos com `SwiftUI` (`MFPDesignSystem`) e `URLSession`; no Linux, só alvos sem frameworks da Apple compilam. Hoje não há alvo confirmado como compatível com Linux.
  - No Android, testes de unidade, `verifyArchitecture`, Android Lint e testes de UI do Compose **na JVM** (Robolectric; capturas com Roborazzi) rodam sem emulador em runner Linux.
  - Workflows com `on.paths` que não disparam deixam checks obrigatórios da proteção de branch "pendentes"; jobs **pulados** contam como sucesso.
  - O MCP do Xcode existe desde o **Xcode 26.3** e conversa com um Xcode aberto com o projeto; o Xcode local da fundação é 26.0.1 ([ADR-0031](0031-apps-mobile-multi-modulares.md), item 5).
  - Vários templates de PR ficam em `.github/PULL_REQUEST_TEMPLATE/` e são escolhidos pelo parâmetro `template=` da URL de criação do PR; o template padrão fica em `.github/pull_request_template.md`. Templates só valem depois de estarem no branch padrão.

## Decisão

### 1. Estrutura de `.github/`

```
.github/
├── pull_request_template.md          padrão: aponta para o template da aplicação
├── PULL_REQUEST_TEMPLATE/            um por aplicação (Definition of Done)
│   ├── app-android.md  app-ios.md  web-app.md  web-admin-app.md  landing-page.md
│   └── api-agente.md  servicos-cqrs.md  infra.md  docs.md
└── workflows/
    ├── README.md                     estrutura planejada (esta decisão)
    ├── ci-web-app.yml  ci-web-admin-app.yml  ci-landing-page.yml
    ├── ci-app-android.yml  ci-app-ios.yml
    ├── ci-servicos.yml  ci-api-agente.yml  ci-contratos.yml
    ├── ci-infra.yml  ci-docs.yml
    ├── deploy-dev.yml  deploy-prod.yml
    └── _node.yml  _cdk-deploy.yml  _frontend-deploy.yml     reutilizáveis (workflow_call)
```

Nesta iteração só existem os templates de PR e o `workflows/README.md`; **nenhum `.yml` é criado** (os arquivos entram na primeira iteração de implementação, junto com o primeiro deploy). Os templates de PR **não têm front matter YAML** (ele apareceria no corpo do PR); a identificação fica num comentário HTML na primeira linha, e o `ci-docs` os trata como exceção.

### 2. Regras comuns a todos os workflows

| Regra | Detalhe |
|---|---|
| Runner | **Linux** (`ubuntu-24.04`, fixado) em todos os workflows. **Nenhum runner macOS** e **nenhum emulador/simulador** na CI |
| Filtro de caminho | Feito por um job `changes` (ação de filtro de caminhos fixada por SHA) e não por `on.paths`, para que o job final `resultado` de cada workflow **sempre** reporte; jobs pulados contam como sucesso. A proteção de `main` exige só `<workflow> / resultado` |
| Arquivos de base | Mudança em `codigo/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.nvmrc` dispara todos os workflows JS/TS; `.github/workflows/**` dispara o workflow alterado |
| Toolchain | Primeiro passo confere a versão (Node 26.14.0 do `.nvmrc`, pnpm 12.26.0 do `packageManager`, Gradle wrapper, `.swift-version`) e falha se divergir (RNF-MANUT-011, RNF-COMPAT-007) |
| Instalação | `pnpm install --frozen-lockfile` (lockfile único, ADR-0034); cache do store do pnpm e do Gradle |
| Segurança | `permissions:` mínimas por job (`contents: read`; `id-token: write` só onde há OIDC; `pull-requests: write` só para comentar diff); ações de terceiros fixadas por SHA; sem segredos em logs; OIDC com roles `mfp-ci-plan`/`mfp-ci-deploy` (ADR-0009) |
| Concorrência | PR: `cancel-in-progress` por branch. Deploy: fila única por ambiente, sem cancelar |
| Relatórios | Relatórios de teste, cobertura e diff vão como artefato do run (retenção curta) e resumo no `GITHUB_STEP_SUMMARY` |

### 3. Workflows de CI (gatilho: `pull_request` para `main` e `push` em `main`)

Exceção (`DEC-1650`): as suítes que o `deploy-dev.yml` chama não têm gatilho de `push`; na `main`, rodam só dentro dele.

| Workflow | Caminhos (`changes`) | Jobs | O que roda |
|---|---|---|---|
| `ci-web-app.yml` | `codigo/apps/web-app/**`, `codigo/pacotes/web-*/**`, `codigo/pacotes/ui-web/**`, `codigo/contratos/**`, base | `changes` → matriz `{shell, remote alterado}` via `_node.yml` → `e2e` (quando existir) → `resultado` | `typecheck`, `test` (Vitest + jsdom, axe nos componentes), `lint` (arquitetura R1–R7), `build` do shell e **só dos remotes afetados** (filtro do pnpm por dependentes); contrato de remote (`assertFeatureModule`); orçamento de bundle; E2E headless (Playwright) com o shell e os remotes buildados, inclusive remote fora do ar |
| `ci-web-admin-app.yml` | `codigo/apps/web-admin-app/**` + pacotes web, contratos, base | `changes` → `verificar` → `resultado` | `typecheck`, `test`, `lint`, `build` (Vite); axe; orçamento de bundle |
| `ci-landing-page.yml` | `codigo/apps/landing-page/**` + pacotes web, base | `changes` → `verificar` → `resultado` | `typecheck`, `test`, `lint`, `build` com pré-renderização; HTML pré-renderizado, metadados e sitemap; validação de `/.well-known/assetlinks.json` e `apple-app-site-association`; axe; Lighthouse CI (proposta) |
| `ci-app-android.yml` | `codigo/apps/app-android/**` | `changes` → `gradle` → `resultado` | JDK 17 + cache do Gradle; `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture lintDevDebug`; testes de UI do Compose e capturas na JVM (Robolectric/Roborazzi, quando existirem). **Sem emulador**, sem Gradle Managed Devices, sem assinatura de release |
| `ci-app-ios.yml` | `codigo/apps/app-ios/**` | `changes` → `linux` → `resultado` | Só o que roda **sem Mac**: as regras de dependência de `scripts/verify.sh` (parte em shell, a separar num modo só de regras), validação do `project.yml`, lint de Swift (proposta: `swift-format lint`) e `swift build`/`swift test` dos alvos compatíveis com Linux **se houver** (imagem oficial do Swift 6.4.3). `swift build`/`swift test` completos, `generate-project.sh` e `xcodebuild` são **locais** |
| `ci-servicos.yml` | `codigo/servicos/servicos-cqrs/**`, `codigo/pacotes/service-kit/**`, `codigo/contratos/**`, base | `changes` → matriz `{serviço} × {command-side, query-side}` via `_node.yml` → `resultado` | `typecheck`, `test` (domínio, casos de uso, `fastify.inject()`, adaptadores com client mockado, teste de arquitetura), contrato do provedor, cobertura do domínio (limiar de RNF-MANUT-005), `build` (bundle esbuild por função). Testes de integração dos adaptadores DynamoDB (transação estado + outbox, idempotência, projeção) contra o **DynamoDB Local** como *service container* do job (imagem `amazon/dynamodb-local` fixada por digest; Docker no runner Linux, sem Mac nem emulador de dispositivo). `_template-servico` entra na matriz quando o kit ou o template mudam |
| `ci-api-agente.yml` | `codigo/servicos/api-agente/**`, `codigo/pacotes/service-kit/**`, `codigo/contratos/**`, base | `changes` → `verificar` → `imagem` → `resultado` | `typecheck`, `test` com o LLM `mock` (filtro de ferramentas por papel, confirmação imposta pelo agente, propagação do token, limites), contrato (cada ferramenta = um CMD/QRY publicado), build da imagem arm64 **sem publicar**. O modelo real não roda aqui: ver "Avaliação do assistente com o modelo real", abaixo |
| `ci-contratos.yml` | `codigo/contratos/**` | `changes` → `schemas` → `resultado` | Schemas compilam; exemplos válidos/inválidos; retrocompatibilidade contra `main`; cobertura do catálogo (`03-cqrs-e-eventos` ↔ schemas); `flags.yaml`. Consumidores rodam nos próprios workflows (todos incluem `codigo/contratos/**`) |
| `ci-infra.yml` | `codigo/infra/**` | `changes` → `sintese` → `diff` → `resultado` | Testes de asserção e snapshot; `cdk synth` de `dev`, `prod` e de um ambiente fictício `test`; `cdk-nag`; `cdk diff` contra `dev` e `prod` com `mfp-ci-plan` (OIDC), publicado como comentário no PR |
| `ci-docs.yml` | `**/*.md`, `.github/**` (exceto `codigo/**/node_modules`) | `changes` → `docs` → `resultado` | Links relativos válidos; front matter (`id`, `status` no conjunto permitido, `deriva_de`, `afeta`, `atualizado`) em todo `.md` versionado, exceto templates de PR, `98-prompt/` e arquivos gerados; nada de `99-temp/` versionado |

Varredura de segredos (secret scanning + push protection) e CodeQL usam a configuração padrão do GitHub (sem `.yml` próprio); atualização de dependências depende da PQ-160 (Renovate ou Dependabot).

### 4. Deploy

| Workflow | Gatilho | Environment | Jobs |
|---|---|---|---|
| `deploy-dev.yml` | `push` em `main` (após o merge) e `workflow_dispatch` | `dev` | `changes` (diferença desde o último deploy bem-sucedido) → **build único** dos artefatos do commit (bundles de frontend, bundles das funções, imagem do agente, `cdk.out`) guardados por SHA → `infra` e pilhas de serviço (`_cdk-deploy.yml`) → frontends (`_frontend-deploy.yml`; só shell/remotes/apps alterados) → `api-agente` → **pós-deploy (G2)**: fumaça, integração e autorização, E2E web (Playwright), segurança de borda. Só implanta o que mudou |
| `deploy-prod.yml` | `workflow_dispatch` com o SHA já aprovado em `dev` (ou disparo após `deploy-dev` verde) | `prod`, com **aprovação manual** do responsável | Confere que o SHA passou no G2 → mostra change sets → implanta **os mesmos artefatos** (sem rebuild) → deploy gradual (canário com rollback por alarme) → fumaça e sintéticos |

**Avaliação do assistente com o modelo real** ([`06-qualidade/avaliacao-do-assistente`](../../../06-qualidade/avaliacao-do-assistente/README.md)): **não** roda na CI de PR (lá o `api-agente` usa o LLM `mock`). Também não roda no `deploy-dev.yml`, nem como parte do G2, nem agendada: o [ADR-0053](0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md), aprovado depois, adiou a avaliação automatizada pelo custo. Quem muda prompt, modelo ou ferramentas faz o roteiro à mão em `dev`, depois do deploy e **antes** de o SHA ir a `prod`, e escreve o resultado no PR; uma garantia que falha segura a ida a `prod` até ser explicada (`IA-P-35`, `DEC-960`). A suíte com o modelo real do [ADR-0085](0085-e2e-do-mcp-e-do-assistente-sem-o-app.md), de disparo manual, ainda não existe. Opcionalmente, o assistente roda na máquina do desenvolvedor com `--llm dev` (ADR-0035).

**Apps móveis não têm `deploy-*.yml`**: build de loja, assinatura e distribuição (faixa interna da Play Console e TestFlight; depois produção nas lojas) são feitos **manualmente a partir da máquina do desenvolvedor** (o Mac, no caso do iOS; seção 6), com o registro no PR de release.

### 5. Workflows reutilizáveis (`workflow_call`, prefixo `_`)

| Workflow | Entradas | Faz |
|---|---|---|
| `_node.yml` | filtro do pnpm, tarefas (`typecheck`, `test`, `lint`, `build`), diretório | Node do `.nvmrc`, pnpm do `packageManager`, conferência de toolchain, cache, `pnpm install --frozen-lockfile`, tarefas, upload de relatórios |
| `_cdk-deploy.yml` | ambiente, pilhas, artefato `cdk.out` | Assume `mfp-ci-deploy` da conta (OIDC), `cdk deploy --app <cdk.out>` das pilhas pedidas na ordem de [`infra-como-codigo`](../../../07-devops/infra-como-codigo/README.md), registra o change set no resumo |
| `_frontend-deploy.yml` | app (ou remote), ambiente, artefato | `s3 sync` dos assets com hash (`immutable`, sem `--delete`), `index.html`/arquivos sem hash com `no-cache`, atualização do `config.json` do ambiente (remotes), invalidação só dos arquivos sem hash |

Tarefas agendadas usam `schedule:` dentro dos workflows existentes: drift de `prod` e `cdk diff` semanal (`ci-infra.yml`), varredura de vulnerabilidades (configuração padrão do GitHub).

### 6. Onde cada teste roda: CI × local

**Regra:** a CI roda só o que não depende de Mac nem de emulador/simulador. Testes com dispositivo, tudo que exige Mac/Xcode e builds de loja rodam **localmente**, e a **evidência vai anexada ao PR** (seção 7). O ambiente local completo (ADR-0035) é o back-end desses testes.

| Componente | CI (Linux) | Local, com evidência no PR |
|---|---|---|
| `app-android` | Build debug, testes JVM, `verifyArchitecture`, Android Lint, Compose/Robolectric e Roborazzi | Instrumentados (Compose/Espresso) em emulador via **Gradle Managed Devices** (API 30 e atual; celular, tablet e dobrável), acessibilidade (TalkBack, Accessibility Scanner), Macrobenchmark, App Links em `dev`, rede ruim, **build de loja** assinado e envio à faixa interna |
| `app-ios` | Regras de dependência, lint, pacotes compatíveis com Linux (se houver) | `scripts/verify.sh` completo, `generate-project.sh` + `xcodebuild` (Dev e Prod), Swift Testing, XCUITest e Accessibility Audit no **simulador iOS 26** e no mais recente, iPhone e iPad (Split View), Dynamic Type, VoiceOver, XCTest metrics, Universal Links em `dev`, **archive** assinado e envio ao TestFlight. Via **MCP do Xcode** ou `xcodebuild`/`simctl` |
| `web-app`, `web-admin-app`, `landing-page` | Tudo automatizado (seção 3) | Capturas de mudança visual (claro/escuro, larguras), E2E contra o ambiente local quando a mudança é transversal |
| `servicos-cqrs`, `api-agente` | Tudo automatizado (seção 3) | Fluxos entre serviços e com o agente no ambiente local quando a mudança é transversal |
| `infra` | Tudo automatizado (seção 3) | — |

### 7. Evidências no PR

| Item | Regra |
|---|---|
| Onde | **Anexos do próprio PR** (arrastar para a seção "Evidências" do template): imagens, vídeos curtos, `.zip` com relatórios. Evidências **não** são versionadas no repositório |
| O que cada evidência identifica | SHA do commit testado; ferramenta e versão (Xcode, Android Studio/AGP, emulador/simulador, imagem de sistema); dispositivo e versão do SO; perfil do ambiente local (`completo`, `hibrido-dev`...) |
| Conteúdo mínimo | Resumo dos testes (passou/falhou/pulou por suíte) + relatório completo compactado: Android `app/build/reports/androidTests/managedDevice/...` (HTML); iOS `.xcresult` compactado ou o resumo devolvido pelo MCP do Xcode; capturas em claro e escuro e por classe de tamanho quando há UI; vídeo curto quando há fluxo novo |
| Frescor | Novo commit que altere código do app depois da evidência exige nova evidência (ou justificativa no PR de que não afeta) |
| Dados | Só dados sintéticos do seed (ADR-0035); nenhum token, e-mail real, segredo ou dado pessoal em captura ou log |
| Revisão | O revisor confere a seção de evidências antes de aprovar; sem evidência obrigatória, o PR não é aprovado |
| Rastreabilidade | O PR guarda a evidência bruta da verificação local. O [registro de validação](../../../06-qualidade/validacoes/README.md) do RF (texto, versionado) liga critério → teste → execução (SHA, resultado) → PR/run, e a matriz de [`06-qualidade/rastreabilidade`](../../../06-qualidade/rastreabilidade/README.md) aponta para o registro (complemento de 2026-12-08: só texto e links; binários continuam fora do repositório) |

### 8. iOS local: MCP do Xcode

- Registro (máquina do desenvolvedor): `claude mcp add --transport stdio xcode -- xcrun mcpbridge` (escopo do usuário ou local; inclusão no `.mcp.json` do repositório é decisão do coordenador, porque só funciona em Mac com Xcode).
- Pré-requisitos: **Xcode 26.3 ou superior** selecionado por `xcode-select` (não só as Command Line Tools); em Xcode › Settings › Intelligence, ativar o acesso de agentes externos às ferramentas do Xcode; Xcode aberto com o `MyFamilyPal.xcodeproj` **gerado** (`scripts/generate-project.sh`); aprovar o pedido de acesso na primeira conexão.
- O que permite (nomes exatos das ferramentas: `/mcp` no Claude Code): compilar o esquema ativo e devolver erros/avisos; listar e rodar testes, com resultado por teste e o caminho do `.xcresult`; ler os problemas do Issue Navigator e diagnósticos de um arquivo; **renderizar previews de SwiftUI como imagem** (útil para claro/escuro, Dynamic Type e iPad); buscar na documentação da Apple; ler e editar arquivos do projeto. No Xcode 27 (prévia): executar e parar o app, interagir com o simulador, ler console/OSLog e um modo sem janela (`xcrun mcp-server`).
- Cuidados: o MCP pode alterar arquivos e configurações; tudo passa por revisão de diff. O `.xcodeproj` é gerado: mudanças de projeto vão para o `project.yml`, não para o projeto.
- Alternativa sem MCP (mesma evidência): `xcodebuild test -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev -destination 'platform=iOS Simulator,name=<iPhone>,OS=26.<x>' -resultBundlePath <saida>.xcresult`; capturas e vídeo com `xcrun simctl io booted screenshot|recordVideo`.

### 9. Android local: equivalentes

- **Gradle Managed Devices** declarados no módulo do app (perfis de celular, tablet e dobrável; API 30 com imagem ATD e a API estável atual), agrupados para rodar com uma tarefa (`./gradlew <grupo>GroupDevDebugAndroidTest`); relatórios em `app/build/reports/androidTests/managedDevice/`.
- Emulador do Android Studio e **`adb`** para o que não é teste automatizado: `adb exec-out screencap -p` (captura), `adb shell screenrecord` (vídeo), `adb logcat -d` (log), `adb shell am start -a android.intent.action.VIEW -d <link>` e `adb shell pm get-app-links <pacote>` (App Links em `dev`).
- Não há equivalente oficial ao MCP do Xcode adotado; agentes de IA usam Gradle e `adb` pelo terminal.

### 10. Templates de PR como Definition of Done

- Um template por aplicação (lista da seção 1) + `docs.md` para PRs só de documentação; o padrão (`pull_request_template.md`) explica como escolher (`?template=<componente>.md` na URL de criação do PR, ou `gh pr create --body-file .github/PULL_REQUEST_TEMPLATE/<componente>.md`).
- Seções obrigatórias em todos: resumo; RF/RNF/ADR de origem; checklist de Definition of Done (testes, rastreabilidade em `06-qualidade`, documentação e front matter, versões em `09-modulos-e-camadas` §7, sem segredos, uso via assistente quando há capacidade nova, i18n en-US/pt-BR, acessibilidade, dark mode e tablet quando há UI); **evidências** (obrigatórias quando há teste local); como testar.
- Item que não se aplica fica marcado com "N/A — motivo". PR que toca mais de uma aplicação usa o template da principal e cola o checklist das demais.
- Os templates evoluem junto com este ADR e com `06-qualidade`; mudar a Definition of Done = mudar o template no mesmo PR.

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| **Runners macOS hospedados pelo GitHub** para iOS | Build e testes de simulador automatizados em todo PR | Minutos de macOS custam várias vezes os de Linux; simuladores lentos e instáveis; custo fora do orçamento enxuto | Rejeitada pelo responsável nesta fase |
| **Runner macOS próprio** (Mac do desenvolvedor registrado como runner) | Sem custo de minutos | Máquina ligada e exposta a código de PR; manutenção; risco de segurança | Rejeitada |
| **Emulador Android na CI** (Gradle Managed Devices em runner Linux com KVM e `swiftshader`) | Instrumentados automatizados | Lento e instável; consome muitos minutos; capturas com renderização por software | Rejeitada nesta fase; reavaliar se a equipe crescer |
| **Device farm** (Firebase Test Lab, BrowserStack) | Dispositivos reais e virtuais variados | Custo por uso/assinatura; mais uma conta e segredo | Rejeitada nesta fase; candidata para matriz de dispositivos (PQ-095) |
| **Xcode Cloud** | Integrado ao Xcode e ao TestFlight; horas gratuitas no Apple Developer Program | Segunda ferramenta de CI além do GitHub Actions; horas limitadas | Rejeitada nesta fase; reavaliar quando houver mais de um desenvolvedor iOS |
| **Um workflow único** para todo o monorepo | Um arquivo | Difícil de ler; jobs de todos os componentes acoplados; checks obrigatórios confusos | Rejeitada: um `ci-<componente>.yml` por componente |
| **`on.paths` no gatilho** em vez do job `changes` | Workflow nem começa se nada mudou | Check obrigatório fica pendente quando o workflow não dispara | Rejeitada para workflows exigidos pela proteção de `main` |
| **Evidências versionadas no repositório** (`06-qualidade/evidencias/`) | Histórico junto ao código | Infla o repositório com binários; risco de dado pessoal versionado; evidência desatualiza | Rejeitada: evidência fica no PR |

## Consequências

- (+) CI barata, rápida e só em Linux; nenhum segredo de assinatura no GitHub enquanto o build de loja for local.
- (+) Definition of Done explícita e igual para pessoas e agentes; o revisor tem um checklist por aplicação.
- (+) Um workflow por componente, com o mesmo nome do componente em todas as pastas (`ci-<componente>.yml`).
- (−) Parte da verificação dos apps depende da disciplina do autor e da revisão humana (evidência não é verificável automaticamente). Mitigação: SHA e versões na evidência, checklist obrigatório, regra de frescor.
- (−) Chaves de upload/assinatura ficam no Mac do desenvolvedor (Keychain, keystore fora do repositório). Mitigação: Play App Signing (a chave de upload pode ser trocada), chave de API do App Store Connect com papel mínimo; ferramenta de distribuição em aberto (PQ-089).
- (−) iOS fica sem verificação automática de compilação na CI enquanto não houver alvo compatível com Linux; quebra de build só aparece localmente.
- (−) O MCP do Xcode exige Xcode 26.3+; a máquina da fundação está no 26.0.1.
- Componentes e áreas afetadas: seção "CI e testes" de cada `03-arquitetura/02-por-componente/<c>`; RNF de verificação local (RNF-MANUT-014 e RNF de compatibilidade/usabilidade dos apps); [`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md); [`06-qualidade`](../../../06-qualidade/README.md); [`.github/workflows/README.md`](../../../.github/workflows/README.md).
- Próximo passo: criar os `.yml` (começando por `_node.yml`, `ci-docs.yml`, `ci-web-app.yml` e `ci-servicos.yml`) e configurar a proteção de `main` e os Environments `dev`/`prod` na primeira iteração de implementação.

## Perguntas em aberto

1. O MCP do Xcode entra no `.mcp.json` do repositório (escopo de projeto) ou fica só no escopo do usuário de quem tem Mac?
2. Atualizar o Xcode local para 26.3+ (exigido pelo MCP) junto com a subida do `swift-tools-version` para 6.4 (pergunta 3 do ADR-0031)?
3. Separar o `scripts/verify.sh` do iOS em "regras" (roda na CI Linux) e "build/test" (local)?
4. Quem guarda as chaves de upload/assinatura das lojas e com que ferramenta se faz o envio local (fastlane, Gradle Play Publisher, Xcode Organizer) — complementa a PQ-089?
5. Quando a evidência local deixa de bastar (ex.: mais de um desenvolvedor, lançamento público) e se reavalia device farm, Xcode Cloud ou runners macOS?

## Fontes (consultadas em 2026-12-07)

- Apple: [Giving external agents access to Xcode](https://developer.apple.com/documentation/xcode/giving-external-agents-access-to-xcode); guias de configuração: [MartianCraft](https://martiancraft.com/blog/2026/11/xcode-mcp-server-setup-guide/), [Daniel Saidi](https://danielsaidi.com/blog/2026/04/30/using-xcode-mcp-with-claude-code), [Artem Novichkov (Xcode 27, modo sem janela)](https://artemnovichkov.com/blog/headless-xcode-from-prompt-to-simulator-with-mcp).
- Android: [Gradle Managed Devices](https://developer.android.com/studio/test/managed-devices), [API `ManagedDevices`](https://developer.android.com/reference/tools/gradle-api/9.2/com/android/build/api/dsl/ManagedDevices), [Roborazzi](https://github.com/takahirom/roborazzi).
- GitHub: [templates de pull request](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository), [parâmetros de URL para criar PR](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/using-query-parameters-to-create-a-pull-request).
