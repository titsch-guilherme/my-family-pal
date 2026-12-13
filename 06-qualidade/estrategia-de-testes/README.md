---
id: QUAL-ESTRATEGIA-TESTES
status: rascunho
deriva_de: [02-requisitos-nao-funcionais, 03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md, 03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md, 03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md, 03-arquitetura/01-sistema/09-modulos-e-camadas/README.md, 07-devops/ci-cd/README.md]
afeta: [codigo, .github, codigo/ambiente-local, 07-devops/ci-cd, 06-qualidade/rastreabilidade, 06-qualidade/validacoes]
atualizado: 2026-12-13
---

# Estratégia de testes

Define **o que** se testa em cada tipo de componente, **onde** cada teste roda (CI, máquina do desenvolvedor, `dev`, `prod`), **como** a verificação local é comprovada no PR e **quais portões** bloqueiam o avanço no pipeline. Ferramentas citadas como `(proposta)` são sugestões a validar; nenhuma está decidida em ADR. As ferramentas já decididas: GitHub Actions + OIDC (ADR-0009), AWS CDK (ADR-0008), TypeScript no back-end (ADR-0016), JSON Schema/CloudEvents para contratos (ADR-0018). As ferramentas de teste por plataforma da tabela 2.0 seguem os ADR-0031 a ADR-0034 (também `proposto`).

**Decisão do responsável (2026-12-07):** testes com emulador/simulador rodam **só localmente**, no ambiente do desenvolvedor, e a CI roda apenas o que **não depende de Mac nem de emulador/simulador**; as evidências dos testes locais são **anexadas ao PR**; todo PR segue o **template da aplicação** como Definition of Done; o iOS é testado localmente com o **MCP do Xcode**; mudanças transversais usam o **ambiente local completo**. Detalhe: [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (workflows, templates, testes locais) e [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (ambiente local), ambos `proposto`.

## 1. Princípios

1. **Pirâmide:** muitos testes rápidos e baratos (unidade, contrato), poucos E2E. Como o custo ocioso deve tender a zero (RNF-CUSTOS-001), testes caros rodam sob demanda ou em agenda, não a cada commit.
2. **Contrato primeiro:** o contrato (JSON Schema em `codigo/contratos/`) é a fronteira entre clientes, serviços e `api-agente`; é o teste que mais protege a evolução independente (RNF-COMPAT-005, RNF-MANUT-006).
3. **Um artefato, vários ambientes:** o artefato testado em `dev` é o mesmo promovido a `prod` (ADR-0009); testes não podem exigir rebuild.
4. **Ambiente é parâmetro:** testes E2E recebem a URL base (`dev.my-family-pal.com`, `my-family-pal.com`, futuros `test.`/`performance-test.`) por variável, sem código específico de ambiente (RNF-MANUT-002).
5. **Segurança e acessibilidade são testes, não revisões:** rodam no CI sempre que possível.
6. **Dados de teste sintéticos:** nunca dados reais de usuários, nunca dados de saúde reais (`AGENTS.md`, regra 9).
7. **Rastreabilidade:** todo teste que cobre um critério de aceite referencia o RF (nome do teste ou anotação, ex.: `[RF-IDF-CONVITE-001] Nome obrigatório`) e entra no [registro de validação](../validacoes/README.md) do RF, de onde a [matriz](../rastreabilidade/README.md) é gerada.
8. **CI sem Mac nem dispositivo:** runner Linux; nada de macOS, emulador ou simulador na CI. O que depende disso roda localmente e deixa **evidência no PR** (seção 3.2).
9. **Definition of Done no PR:** o template da aplicação ([`.github/PULL_REQUEST_TEMPLATE/`](../../.github/PULL_REQUEST_TEMPLATE/)) lista os testes obrigatórios; o revisor não aprova sem ele preenchido (seção 3.3).
10. **Local antes de `dev`:** mudança transversal é provada no [ambiente local](../../codigo/ambiente-local/README.md) antes do merge; o `dev` confirma o que só a AWS real mostra (ADR-0035, seção 7).

## 2. Pirâmide por tipo de componente

### 2.0 Resumo por plataforma

| Nível | Android | iOS | Web (`web-app`, `web-admin-app`, `landing-page`) | Serviços CQRS e `api-agente` |
|---|---|---|---|---|
| Unidade (`domain`, `application`, ViewModel/model) | JUnit + kotlinx-coroutines-test + Turbine (fakes de `:core:testing`) | Swift Testing (`import Testing`, fakes de `MFPTesting`) | Vitest | Vitest (casos de uso sem Fastify) |
| Adaptadores e UI | Compose UI test na JVM (Robolectric) | Swift Testing + ViewInspector/snapshot (proposta) | Vitest + Testing Library | Vitest + `fastify.inject()` (rotas, erros RFC 9457, cabeçalhos); adaptadores DynamoDB com emulador/mocks |
| Arquitetura (regras R1–R6 de [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras), RNF-MANUT-010) | `./gradlew verifyArchitecture` (task Gradle própria; sem Konsist) | `scripts/verify.sh` (manifests + imports por pasta) | Teste Vitest de imports e `package.json` (`pnpm --filter <app> lint`; sem ESLint por causa do TS 7) | Teste Vitest `tests/architecture.test.ts` em `pnpm test`; serviço não depende de outro serviço |
| Contrato | Cliente contra `codigo/contratos` | Idem | Cliente contra os schemas + **contrato de remotes MF** (2.2) | Provedor contra os schemas (2.5) |
| Ponta a ponta | **Maestro** em emulador (`codigo/e2e-mobile`, **local**, no relatório da auditoria) | **Maestro** em simulador (**local**, no relatório da auditoria) | Playwright (CI headless; `dev` após deploy; local na mudança transversal) | Ambiente local (mudança transversal) e integração em `dev` |
| Onde roda | CI Linux: unidade, Compose na JVM, arquitetura, lint, build debug. Local: instrumentados, benchmark, build de loja | CI Linux: regras e pacotes compatíveis com Linux (se houver). Local (Mac): `verify.sh`, `xcodebuild`, testes, build de loja | CI | CI (com DynamoDB Local no runner); `dev` |


### 2.1 Apps nativos (`app-android`, `app-ios`)

Coluna **Onde**: `CI` = workflow `ci-app-android`/`ci-app-ios` em runner Linux; `Local` = máquina do desenvolvedor (Mac para iOS), com evidência anexada ao PR; `Local release` = antes de enviar à loja, com evidência no PR de release.

| Camada | Android (Kotlin/Compose) | Onde | iOS (Swift/SwiftUI) | Onde |
|---|---|---|---|---|
| Unidade (domínio, casos de uso, view models) | JUnit + kotlinx-coroutines-test + Turbine (fakes das portas; MockK só onde um fake não couber) | CI | Swift Testing (`scripts/verify.sh`) | Local; CI só para pacotes compatíveis com Linux, se houver |
| Arquitetura (módulos e camadas) | `./gradlew verifyArchitecture`: `:feature:*` não depende de `:feature:*`; `domain`/`application` sem Android/Compose/Ktor/Hilt (ADR-0031) | CI | Regras de `scripts/verify.sh`: manifests das features só com `../../Core` e `import` por camada (ADR-0031) | CI (parte em shell) e local |
| Lint e build | Android Lint; `assembleDevDebug` | CI | Lint de Swift (proposta); `generate-project.sh` + `xcodebuild` `Dev`/`Prod` | CI (lint); local (build) |
| Componentes de UI e tokens | Compose UI tests na JVM (Robolectric); capturas **Roborazzi** por estado de tela (ADR-0044) | CI | Previews renderizados pelo MCP do Xcode; capturas **swift-snapshot-testing** por estado de tela (ADR-0044) | Local |
| Dark mode e escala de fonte | Capturas por tema e escala máxima na JVM (RNF-USAB-003/005) | CI | Idem, com Dynamic Type (RNF-IOS-USAB-002) | Local |
| Tablet, foldable e janela | Capturas por classe de largura na JVM; emulador de tablet/dobrável (Gradle Managed Devices) para postura e mudança de configuração (RNF-USAB-007, ADR-0028) | CI (capturas); local (emulador) | Simulador iPhone/iPad, Split View/Slide Over | Local |
| Contrato (cliente) | Cliente validado contra `codigo/contratos` | CI | Idem | Local (CI se compatível com Linux) |
| Instrumentado / UI ponta a ponta | Espresso/Compose + **Gradle Managed Devices** (API 30 e atual, RNF-COMPAT-001), contra o ambiente local ou `dev` | Local | XCUITest em **simulador iOS 26** e no mais recente (RNF-COMPAT-002), pelo **MCP do Xcode** ou `xcodebuild test`, contra o ambiente local ou `dev` | Local |
| Links de convite | App Links verificados (RNF-ANDROID-COMPAT-002); `assetlinks.json` validado na CI da landing | Local, em `dev` | Universal Links (RNF-IOS-COMPAT-002); `apple-app-site-association` validado na CI da landing | Local, em `dev` |
| Acessibilidade | Lint de acessibilidade; Accessibility Scanner e TalkBack | CI (lint); local (manual) | Accessibility Audit (XCUITest) + VoiceOver | Local |
| Desempenho | Macrobenchmark (cold start, jank; RNF-DESEMP-005/007) | Local release (dispositivo de referência) | XCTest metrics | Local release |
| Tamanho do app | Verificação de tamanho no build | CI (debug); local release | Idem | Local release |
| Build de loja | `bundleProdRelease` assinado, envio à faixa interna da Play Console | Local release | Archive `Prod` assinado, envio ao TestFlight | Local release |

### 2.2 SPAs React (`web-app`, `web-admin-app`) e landing (`landing-page`)

| Camada | Ferramenta (proposta) | Estágio |
|---|---|---|
| Unidade e componentes | Vitest + Testing Library (casos de uso testados sem React) | PR |
| Arquitetura (módulos e camadas) | Remote/módulo não declara outro módulo de domínio; `domain`/`application` sem `react` nem `fetch` (ADR-0032). Teste Vitest que varre imports: `pnpm --filter @mfp/web-app-shell lint`, `pnpm --filter @mfp/web-admin-app lint`, `pnpm --filter @mfp/landing-page lint` | PR |
| **Contrato de remotes MF** (`web-app`) | Para cada remote: o build gera `mf-manifest.json`; o `./Module` exposto satisfaz o `FeatureModule` de `@mfp/web-navigation/react` (`assertFeatureModule(module, { id })`: id, montagens, rotas, itens de navegação); mudança só aditiva ou novo exposto em paralelo (ADR-0032); as versões dos compartilhados singleton são as do lockfile (RNF-COMPAT-008) | PR do remote e do shell |
| Remote isolado (`web-app`) | Fumaça em `dev` após deploy de um único remote: shell atual carrega o remote novo; falha de um remote não derruba os outros domínios | dev |
| Contrato (cliente da API) | Validação das chamadas contra os schemas | PR |
| Acessibilidade | axe-core em testes de componente e de página; Lighthouse CI (RNF-USAB-001, RNF-WEB-USAB-001) | PR |
| Orçamento de bundle | Verificação de tamanho (<= 200 KB gzip na rota inicial, RNF-WEB-DESEMP-002) | PR |
| Desempenho web | Lighthouse CI no PR; RUM em produção (RNF-WEB-DESEMP-001) | PR; prod |
| E2E multi-navegador | Playwright em Chromium, Firefox e WebKit (RNF-COMPAT-003) | dev (após deploy) |
| Dark mode, responsivo | Screenshots por tema e por largura (celular a desktop) | PR/dev |
| Roteamento sob `/app` e SPA fallback | Teste de fumaça: `/`, `/app/`, `/app/any-route` (RNF-WEB-COMPAT-001) | dev, prod (sintético) |
| Cabeçalhos de segurança | Verificação automática (CSP, HSTS; RNF-SEG-011, RNF-ADMIN-SEG-004) | dev |
| Landing: SEO e SSG | Verificação de HTML pré-renderizado, metadados, sitemap (RNF-LANDING-SEO-001/DESEMP-002) | PR |
| Backoffice: autorização e MFA | E2E por papel de operador (`catalog-curator`, `support`, `assistant-auditor`, `platform-admin`; `01-requisitos-funcionais/05-backoffice`, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`) e MFA obrigatório (RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-002, RNF-SEG-015) | dev |

### 2.3 Serviços Lambda CQRS (`servicos-cqrs/*`)

| Camada | O que cobre | Estágio |
|---|---|---|
| Unidade de domínio | Agregados, regras `RN-*`, invariantes (ex.: nunca remover o último administrador). Meta de cobertura >= 70% (RNF-MANUT-005, em aberto) | PR |
| Rotas HTTP com `fastify.inject()` (Vitest) | Validação de entrada, autorização por claims, `Idempotency-Key`, erros RFC 9457 com `trace_id`, propagação de `traceparent`/`X-Correlation-Id` | PR |
| Handlers com DynamoDB Local ou mocks da AWS SDK | Command-side, query-side, projeções, consumidores de evento; transação estado + outbox | PR (CI com DynamoDB Local como *service container* do job, ADR-0036) |
| Arquitetura e formato de log | `domain`/`application` sem `fastify`, `@aws-sdk/*`, `pino` (ADR-0033); linha de log do `@mfp/service-kit` com todos os campos obrigatórios e sem campos proibidos ([padrões](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md)) | PR |
| Template de serviço | `_template-servico` passa por typecheck e testes como qualquer serviço (ADR-0034) | PR |
| **Contrato** | Entradas e saídas dos handlers validadas contra `codigo/contratos` (ver 2.5) | PR |
| Autorização | Matriz papel x contrato: cada CMD/QRY testado com os papéis `admin`, `member`, `dependent`, com a relação de responsável (`guardian`, claim `mfp:guardian_of`), com token de outra família e sem token (RNF-CQRS-SEG-001, RNF-SEG-008) | PR e dev |
| Idempotência e eventos | Mesmo command duas vezes; evento duplicado; falha com DLQ (RNF-CQRS-DISP-001/002, RNF-DISP-006) | Local (funcional, ambiente local) e dev (semântica real de SQS/EventBridge) |
| Consistência eventual | Atraso command → query medido (p95 <= 2 s, RNF-CQRS-CONS-001) | dev |
| Fluxo entre serviços no ambiente local | Command → evento → projeção → query entre serviços, com o gateway local e as personas do seed (ADR-0035) | Local (mudança transversal, evidência no PR) |
| Integração em `dev` | Pilhas reais (API Gateway, Lambda, DynamoDB, EventBridge, SQS) via URL do ambiente | dev |
| Carga e cold start | k6 (proposta); init duration (RNF-DESEMP-001/002/003) | dev, agendado |
| Segurança do convite | Entropia do token, expiração, uso único, resposta genérica para token inexistente (RNF-SEG-014) | dev |
| Privacidade | Exclusão/exportação ponta a ponta; TTL de retenção (RNF-PRIV-005/006/007, RNF-CQRS-PRIV-001) | dev, semestral em prod |

### 2.4 `api-agente`

Testes tradicionais (unidade do laço do agente, filtro de ferramentas por permissão, propagação do token, limites de custo/iterações, streaming pela borda) seguem o padrão 2.3, com `fastify.inject()` em `/invocations` e `/ping` (ADR-0033). Na CI o LLM é o adaptador **`mock`** (determinístico, sem custo); o modelo real só entra no uso em `dev` e, opcionalmente, no ambiente local com `--llm dev` (ADR-0035, ADR-0036). A qualidade **do comportamento do modelo** é acompanhada por telemetria, em [`avaliacao-do-assistente`](../avaliacao-do-assistente/README.md); não há portão automático para ela. Testes de contrato do agente validam que **cada ferramenta** corresponde a um CMD/QRY publicado (`RF-IA-FERRAMENTAS-003`) e que o agente nunca chama dados diretamente (RNF-AGENTE-SEG-005).

#### Dois contextos de qualidade para o assistente (2026-12-13, ADR-0053)

O que o **sistema** garante é provado por teste. O que o **modelo** faz é acompanhado em uso, por telemetria, porque não é determinístico e uma avaliação automatizada custa caro demais para o momento do projeto (decisão do responsável na rodada r01 do módulo 04):

| | Contexto determinístico | [Observação em uso](../avaliacao-do-assistente/README.md) |
|---|---|---|
| Cobre | Permissão, confirmação, validação, cartões, limites, telas | Entender o pedido, escolher a ferramenta, perguntar, recusar, montar uma proposta |
| Modelo | Roteirizado (`mock`) | O de verdade, no uso real em `dev` e `prod` |
| Resultado | Passa ou falha | Sinais ao longo do tempo ([`sinais.json`](../avaliacao-do-assistente/sinais.json)) |
| Portão | G0 e G1 (merge) | Nenhum automático; roteiro de fumaça à mão em `dev` e leitura dos sinais |

Regras: (1) teste comum **nunca** chama o modelo de verdade nem usa "tentar de novo até passar"; (2) nenhuma regra de segurança depende do modelo; (3) as telas do assistente são capturadas com **conversas gravadas** (dados de exemplo no formato do contrato), então a aderência ao protótipo continua determinística; (4) um cenário Gherkin do módulo 04 que depende do modelo é marcado como observado em uso, e o comando de prontidão o conta à parte, sem exigir teste nem captura; (5) a esteira automatizada (casos, limiares, juiz) está no backlog (`BKL-036`).

### 2.5 Contratos (`codigo/contratos/`)

| Teste | Descrição |
|---|---|
| Validade dos schemas | Cada JSON Schema compila; exemplos válidos passam e inválidos falham |
| Provedor | Respostas reais dos handlers conformes ao schema de saída |
| Consumidor | Cada consumidor (apps, web, `api-agente`) usa só campos existentes; testes *consumer-driven* (RNF-COMPAT-005) |
| Retrocompatibilidade | Comparação com a versão major anterior (ex.: ferramenta `buf`-like para JSON Schema, proposta): remover campo obrigatório ou mudar tipo quebra o build (RNF-CQRS-MANUT-001) |
| Envelope de eventos | CloudEvents: `type` versionado (`mfp.family.<Evento>.v1`), campos obrigatórios, sem dados sensíveis no evento de perfil |
| Cobertura de catálogo | Todo CMD/QRY/EVT do catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos/` tem schema, e vice-versa |

### 2.6 IaC (`codigo/infra/`)

| Teste | Ferramenta | Estágio |
|---|---|---|
| Síntese | `cdk synth` para todos os ambientes (`dev`, `prod`, e um ambiente fictício `test` para provar que ambiente é parâmetro, RNF-ESCAL-007) | PR |
| Regras de segurança e custo | `cdk-nag` (AwsSolutions + regras próprias: sem NAT Gateway, sem recurso de custo fixo, RNF-CUSTOS-002) | PR |
| Snapshot | Testes de snapshot/assertions (`aws-cdk-lib/assertions`) de recursos críticos (CloudFront, WAF, Cognito, tabelas, SCPs) | PR |
| Diff | `cdk diff` com a role `mfp-ci-plan`, anexado ao PR | PR |
| Tags e orçamento | Aspect de tags obrigatórias; Budgets por conta de workload (`dev` US$ 20, `prod` US$ 50) com alertas (RNF-CUSTOS-003/005/009) | PR |
| Drift | Detecção semanal em `prod` (RNF-MANUT-001) | agendado |
| Política de regiões | Nenhum recurso fora de `us-east-1` (região única, ADR-0002, PQ-067); SCP `region-allowlist` | PR |

### 2.6.1 Segurança transversal

Varredura de segredos (gitleaks), dependências (Dependabot/Renovate + auditoria do gerenciador), análise estática (CodeQL, proposta) e varredura dinâmica básica da borda em `dev` (OWASP ZAP baseline, proposta). Pentest externo antes do lançamento: pergunta em aberto (`PQ-057` em `08-governanca/backlog/perguntas-em-aberto.md`).

### 2.7 Fim a fim (E2E) nos dois ambientes

| Ambiente | URL | O que roda | Quando |
|---|---|---|---|
| Local | `http://localhost:4000` (ambiente local, ADR-0035) | E2E web (Playwright) e mobile (emulador/simulador) das jornadas afetadas pela mudança, antes do merge | No PR, com evidência anexada |
| `dev` | `dev.my-family-pal.com` (`/app`, `/api`, `/agent`, `admin.dev.my-family-pal.com`) | Fumaça, E2E web com Playwright (no `deploy-dev.yml`), contrato, carga leve, segurança de borda, roteiro de fumaça do assistente (à mão, quando muda prompt ou modelo). **Mobile em `dev`**: localmente, emulador/simulador do desenvolvedor contra a API `dev` (links universais, login real), com evidência no PR | Após cada deploy em `dev` (merge em `main`) |
| `prod` | `my-family-pal.com` (`/app`, `/api`, `/agent`, `admin.my-family-pal.com`) | **Somente** fumaça e sintéticos de leitura (CloudWatch Synthetics): rotas estáticas, `/.well-known/*`, saúde da API, login de conta de teste dedicada; sem criar dados reais de famílias | Contínuo (SLO) e após deploy |
| Futuros `test.`, `performance-test.` | `test.my-family-pal.com` etc. | `performance-test` receberia carga (k6) em escala; `test` receberia E2E pesado sem competir com `dev` | Sem retrabalho: só novo parâmetro |

Jornadas E2E mínimas da Fase 0 (todas derivadas dos RF): (1) primeiro login e criação de família; (2) convidar adulto, compartilhar link, aceitar em outro dispositivo/conta; (3) abrir link sem app instalado (fallback web e lojas); (4) adicionar dependente sem conta e vincular conta depois; (5) promover/rebaixar administrador e sair da família; (6) mesmas ações pelo assistente, incluindo confirmação; (7) backoffice: buscar família e ver ação auditada.

### 2.8 Acessibilidade, dark mode, foldable/tablet, desempenho

| Tema | Automático | Manual | RNF |
|---|---|---|---|
| Acessibilidade | axe-core, Lighthouse, lint Android (CI); Accessibility Audit iOS (local) | TalkBack e VoiceOver por PR que muda UI e por release (local, evidência no PR); auditoria externa em aberto | RNF-USAB-001/004/006/009 |
| Dark mode | Capturas por tema (web e Android na JVM: CI; iOS: local); contraste validado nos tokens (ADR-0025) | Revisão visual por PR com capturas claro/escuro anexadas | RNF-USAB-002/003 |
| Foldable e tablet | Snapshots por classe de janela; testes de mudança de configuração | Aparelhos físicos ou nuvem (lista em aberto, `05-design/design-system/adaptatividade.md`) | RNF-USAB-007, RNF-COMPAT-004, ADR-0028 |
| Desempenho | Lighthouse CI; k6; Macrobenchmark; XCTest metrics | Dispositivo de referência (em aberto) | RNF-DESEMP-001 a 009 |

## 3. Onde cada teste roda: CI × local × `dev` × `prod`

| Teste | CI (runner Linux, a cada PR) | Local (máquina do desenvolvedor; evidência no PR) | `dev` | `prod` |
|---|---|---|---|---|
| Unidade, componente, arquitetura, contrato, lint, build (web, serviços, `api-agente` com LLM `mock`, Android na JVM), `cdk synth`/`cdk-nag`/snapshot de IaC, segurança estática | Sim | Antes de abrir o PR (mesmos comandos de [`07-devops`](../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)) | — | — |
| Adaptadores DynamoDB dos serviços | Sim (DynamoDB Local como *service container*) | Sim | — | — |
| Tudo que exige **Mac/Xcode** (build e testes do iOS, `scripts/verify.sh` completo) | Não (só regras e pacotes compatíveis com Linux, se houver) | **Sim** (MCP do Xcode ou `xcodebuild`) | — | — |
| **Instrumentados em emulador/simulador**, acessibilidade manual, tablet/dobrável em dispositivo, benchmark | **Não** | **Sim**, contra o ambiente local ou `dev` | Apps locais apontando para `dev` | — |
| Fluxos transversais (vários serviços, eventos, agente, frontends) | Não (pergunta 4 do ADR-0035) | **Sim**, no ambiente local (ADR-0035) | Sim (G2) | — |
| Integração com pilhas reais, autorização ponta a ponta, idempotência/DLQ reais, carga leve, E2E web, segurança de borda | — | Uso opcional do assistente com `--llm dev` | **Sim** (G2, `deploy-dev.yml`) | Não |
| Build de loja e distribuição interna | **Não** | **Sim** (PR de release) | Variante `dev` dos apps aponta para `dev` | — |
| Fumaça, sintéticos, SLO, drift | — | — | Sim | Sim (somente leitura) |
| Desempenho em escala | — | — | Limitado | Nunca |

### 3.1 Ambiente local

O [ambiente local completo](../../codigo/ambiente-local/README.md) ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) sobe serviços (processos Node), `api-agente` (LLM `mock` ou `dev`), frontends (dev servers), DynamoDB Local, ElasticMQ, um roteador de eventos e um emissor OIDC local com personas sintéticas, atrás de uma borda local com o mesmo mapa de paths do domínio real. É o back-end dos testes com dispositivo e das mudanças transversais. O que ele **não** reproduz (IAM, API Gateway, CloudFront/WAF, runtime Lambda/AgentCore, semântica exata de eventos, links universais, telemetria, desempenho) continua no portão G2 em `dev`.

### 3.2 Evidências no PR: o relatório da auditoria de desenvolvimento

Decisão do responsável (2026-12-10, [ADR-0044](../../03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md)): a evidência de um PR que implementa RFs é **um único relatório por módulo**, o da [auditoria de desenvolvimento](../auditorias-de-desenvolvimento/README.md), gerado pelo **portão G0** antes de abrir o PR. Ele substitui as capturas, vídeos e relatórios de teste avulsos que a ADR-0036 §7 pedia como anexos.

| O que o relatório mostra | De onde vem |
|---|---|
| Testes de cada componente afetado, por RF (unidade, contrato, Compose na JVM, Swift Testing, Vitest) | Suítes da `config.json` do módulo (`testes --executar`), JUnit em `_local/testes/` |
| Capturas de estado de tela nativas (tamanhos de tela, claro e escuro) | Roborazzi (Android, JVM) e swift-snapshot-testing (iOS, simulador), importados pelo nome |
| Fluxos ponta a ponta nos apps, com captura e vídeo | Maestro em emulador e simulador ([`codigo/e2e-mobile`](../../codigo/e2e-mobile/README.md)) |
| Capturas e vídeos do web | Playwright pelo `roteiro-de-captura.json` (`capturar-web.cjs`) |
| Aderência de cada captura ao protótipo aprovado, com limiar mínimo | `comparar-design.cjs` (protótipo de `05-design/telas` × captura; `aderencia_minima` na `config.json`) |
| Registro de validação, base e ⚠ revalidar, specs | `06-qualidade/validacoes`, `11-especificacoes` |

O relatório traz o **SHA testado**, a máquina e as versões; usa só dados sintéticos; os binários ficam em `_local/` (fora do git) e seguem na publicação do relatório (`--publicar`). Commit novo que altere o app exige rodar o G0 de novo (o `gate` acusa resultado e captura velhos). Cada rodada vira uma linha de execução no [registro de validação](../validacoes/README.md) do RF, com o link do relatório.

Fora de módulo, a evidência continua no template: build de loja (versão/build, faixa interna/TestFlight, mapeamento/dSYM), roteiro de fumaça do assistente com `--llm dev` quando o PR muda prompt, modelo ou catálogo de ferramentas (o que foi pedido e o que aconteceu, em texto) e mudança só de infraestrutura.

### 3.3 Definition of Done: templates de PR

Cada aplicação tem um template em [`.github/PULL_REQUEST_TEMPLATE/`](../../.github/PULL_REQUEST_TEMPLATE/) (`app-android`, `app-ios`, `web-app`, `web-admin-app`, `landing-page`, `api-agente`, `servicos-cqrs`, `infra`, `docs`); o [template padrão](../../.github/pull_request_template.md) explica como escolher (`?template=<componente>.md`). Todos pedem: resumo; RF/RNF/ADR de origem; checklist (testes, rastreabilidade, documentação e front matter, sem segredos, uso via assistente, i18n, e — quando há UI — acessibilidade, dark mode e tablet); **evidências**; como testar. Mudou a estratégia, muda o template no mesmo PR.

## 4. Portões de qualidade

Alinhados a [`07-devops/ci-cd`](../../07-devops/ci-cd/README.md), ao ADR-0009 e ao ADR-0036 (PR → merge em `main` → build único → deploy `dev` → testes → aprovação manual → deploy `prod` com canário e rollback por alarme).

| Portão | Posição | Critério para passar | Bloqueia |
|---|---|---|---|
| G1 — Pull request (CI) | Antes do merge | Job `resultado` verde em todos os `ci-<componente>.yml` afetados: unidade; **testes de arquitetura** (RNF-MANUT-010); **toolchain e lockfile** (RNF-MANUT-011); **contrato de remotes MF**; cobertura do domínio >= limiar; **contratos** (validade e retrocompatibilidade); adaptadores contra DynamoDB Local; `cdk synth` + `cdk-nag` + snapshot; gitleaks; dependências sem vulnerabilidade crítica; axe/Lighthouse CI nos web; capturas de UI na JVM (Android); tamanho de bundle; links e front matter (`ci-docs`) | Merge |
| G0 — Antes de abrir o PR (local) | Máquina do desenvolvedor | `auditoria_dev.py gate <modulo>` sem bloqueio para os RFs que o diff toca: testes dos componentes afetados passando e gerados no código atual; registro de validação sem erro nem ⚠ revalidar; capturas do roteiro (nativas, Maestro, Playwright) atualizadas em cada plataforma de UI afetada; **aderência ao protótipo ≥ limiar** em cada captura (ADR-0044) | Abertura do PR |
| G1L — Pull request (local) | Antes do merge | Template da aplicação preenchido (Definition of Done), **resultado do G0 e link do relatório da auditoria de desenvolvimento** no último commit; instrumentados Android (API 30 e atual) e iOS no simulador (iOS 26 e atual) cobertos pelas suítes do relatório; fluxo transversal no ambiente local quando aplicável (RNF-MANUT-014) | Aprovação do revisor |
| G2 — Pós-deploy em `dev` | Após o merge (`deploy-dev.yml`) | Fumaça; integração e autorização; E2E web; segurança de borda; sintéticos. O assistente não tem portão automático com modelo de verdade (ADR-0053): mudança de prompt ou de modelo passa pelo roteiro de fumaça à mão e pela leitura dos sinais | Promoção a `prod` |
| G3 — Aprovação para `prod` | Antes do deploy em prod (`deploy-prod.yml`) | G2 verde no mesmo SHA; todo RF da entrega com [registro de validação](../validacoes/README.md) em `verificado em dev` (nenhum em `NI`, `EA`, `REG` ou `⚠ revalidar`) e `validacao.py verificar --estrito` sem erro; change set do CloudFormation revisado (GitHub Environment `prod`); checklist de privacidade quando há dado pessoal novo | Deploy em `prod` |
| G4 — Deploy gradual em `prod` | Durante o deploy | Canário 10% por 5 a 10 min sem alarme de erro/latência | Rollback automático |
| G5 — Release de loja (local) | PR de release mobile | Instrumentados em API 30 e atual e iOS 26 e atual; macrobenchmark/XCTest metrics dentro da meta; acessibilidade manual; App Links/Universal Links verificados em `dev`; rótulos de privacidade; build assinado enviado à faixa interna/TestFlight — tudo com **evidência no PR de release** | Envio à produção das lojas |
| G6 — Agendado | Semanal/mensal | Drift de IaC; varredura de vulnerabilidades; leitura semanal dos sinais do assistente; teste de ambiente ocioso (custo); revisão de alertas | Abre issue; não bloqueia deploy |

## 5. Estrutura de testes no repositório (proposta)

Testes de um componente em `codigo/<tipo>/<componente>/tests/`; testes compartilhados (contrato entre componentes, E2E) em um pacote `codigo/` próprio, a definir em [`codigo/README.md`](../../codigo/README.md); dados sintéticos e personas do ambiente local em `codigo/ambiente-local/seed/` (ADR-0035), reaproveitados pelos E2E. Os binários de evidência dos testes locais **não** entram no repositório (ficam no PR); o registro em texto de cada validação fica em [`06-qualidade/validacoes/<modulo>/<capacidade>/<RF>.md`](../validacoes/README.md). Este documento não cria código.

## Perguntas em aberto

- Quais dispositivos físicos ou serviço de nuvem para foldable/tablet e como medir desempenho (dispositivos de referência).
- Haverá teste de intrusão externo e auditoria externa de acessibilidade antes do lançamento?
- Ambiente `test` antes do lançamento ou `dev` + aprovação manual basta (`07-devops/ambientes`)?
- Cobertura mínima de 70% é adequada ao estágio (`RNF-MANUT-005`)?
- ~~O custo de minutos de macOS no GitHub (testes iOS) entra no orçamento?~~ Respondida pela decisão de 2026-12-07: a CI não usa macOS (ADR-0036).
- Quando a evidência local deixa de bastar (mais desenvolvedores, lançamento público) e se reavalia device farm, Xcode Cloud ou runners macOS (pergunta 5 do ADR-0036)?
- Separar o `scripts/verify.sh` do iOS em regras (CI Linux) e build/test (local)? Existe algum pacote Swift a tornar compatível com Linux para ganhar verificação na CI?
- Um job da CI deve subir o ambiente local (Docker, LLM `mock`) para testes entre serviços antes do merge (pergunta 4 do ADR-0035)?

Todas consolidadas em [`08-governanca/backlog/perguntas-em-aberto.md`](../../08-governanca/backlog/perguntas-em-aberto.md).
