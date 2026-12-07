---
id: QUAL-ESTRATEGIA-TESTES
status: rascunho
deriva_de: [02-requisitos-nao-funcionais, 03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md, 03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md, 03-arquitetura/01-sistema/09-modulos-e-camadas/README.md, 07-devops/ci-cd/README.md]
afeta: [codigo, 07-devops/ci-cd, 06-qualidade/rastreabilidade]
atualizado: 2026-12-07
---

# Estratégia de testes

Define **o que** se testa em cada tipo de componente, **onde** cada teste roda e **quais portões** bloqueiam o avanço no pipeline. Ferramentas citadas como `(proposta)` são sugestões a validar; nenhuma está decidida em ADR. As ferramentas já decididas: GitHub Actions + OIDC (ADR-0009), AWS CDK (ADR-0008), TypeScript no back-end (ADR-0016), JSON Schema/CloudEvents para contratos (ADR-0018). As ferramentas de teste por plataforma da tabela 2.0 seguem os ADR-0031 a ADR-0034 (também `proposto`).

## 1. Princípios

1. **Pirâmide:** muitos testes rápidos e baratos (unidade, contrato), poucos E2E. Como o custo ocioso deve tender a zero (RNF-CUSTOS-001), testes caros rodam sob demanda ou em agenda, não a cada commit.
2. **Contrato primeiro:** o contrato (JSON Schema em `codigo/contratos/`) é a fronteira entre clientes, serviços e `api-agente`; é o teste que mais protege a evolução independente (RNF-COMPAT-005, RNF-MANUT-006).
3. **Um artefato, vários ambientes:** o artefato testado em `dev` é o mesmo promovido a `prod` (ADR-0009); testes não podem exigir rebuild.
4. **Ambiente é parâmetro:** testes E2E recebem a URL base (`dev.my-family-pal.com`, `my-family-pal.com`, futuros `test.`/`performance-test.`) por variável, sem código específico de ambiente (RNF-MANUT-002).
5. **Segurança e acessibilidade são testes, não revisões:** rodam no CI sempre que possível.
6. **Dados de teste sintéticos:** nunca dados reais de usuários, nunca dados de saúde reais (`AGENTS.md`, regra 9).
7. **Rastreabilidade:** todo teste que cobre um critério de aceite referencia o RF (nome do teste ou anotação) e entra na [matriz](../rastreabilidade/README.md).

## 2. Pirâmide por tipo de componente

### 2.0 Resumo por plataforma

| Nível | Android | iOS | Web (`web-app`, `web-admin-app`, `landing-page`) | Serviços CQRS e `api-agente` |
|---|---|---|---|---|
| Unidade (`domain`, `application`, ViewModel/model) | JUnit + kotlinx-coroutines-test + Turbine (fakes de `:core:testing`) | Swift Testing (`import Testing`, fakes de `MFPTesting`) | Vitest | Vitest (casos de uso sem Fastify) |
| Adaptadores e UI | Compose UI test | Swift Testing + ViewInspector/snapshot (proposta) | Vitest + Testing Library | Vitest + `fastify.inject()` (rotas, erros RFC 9457, cabeçalhos); adaptadores DynamoDB com emulador/mocks |
| Arquitetura (regras R1–R6 de [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras), RNF-MANUT-010) | `./gradlew verifyArchitecture` (task Gradle própria; sem Konsist) | `scripts/verify.sh` (manifests + imports por pasta) | Teste Vitest de imports e `package.json` (`pnpm --filter <app> lint`; sem ESLint por causa do TS 7) | Teste Vitest `tests/architecture.test.ts` em `pnpm test`; serviço não depende de outro serviço |
| Contrato | Cliente contra `codigo/contratos` | Idem | Cliente contra os schemas + **contrato de remotes MF** (2.2) | Provedor contra os schemas (2.5) |
| Ponta a ponta | Compose/Espresso instrumentado | XCUITest | Playwright | Integração em `dev` |


### 2.1 Apps nativos (`app-android`, `app-ios`)

| Camada | Android (Kotlin/Compose) | iOS (Swift/SwiftUI) | Estágio |
|---|---|---|---|
| Unidade (domínio, casos de uso, view models) | JUnit + kotlinx-coroutines-test + Turbine (fakes das portas; MockK só onde um fake não couber) | Swift Testing | PR |
| Componentes de UI e tokens | Compose UI tests; snapshots (Paparazzi/Roborazzi, proposta) | Snapshot de SwiftUI (proposta) | PR |
| Arquitetura (módulos e camadas) | `./gradlew verifyArchitecture`: `:feature:*` não depende de `:feature:*`; `domain`/`application` sem Android/Compose/Ktor/Hilt (ADR-0031) | `scripts/verify.sh`: manifests das features só com `../../Core` e `import` por camada (ADR-0031) | PR |
| Dark mode e escala de fonte | Snapshot por tema e escala máxima (RNF-USAB-003/005) | Idem, com Dynamic Type (RNF-IOS-USAB-002) | PR |
| Tablet, foldable e janela | Snapshots por classe de largura (compact/medium/expanded) e posturas dobráveis (RNF-USAB-007, ADR-0028) | Snapshots iPhone/iPad, Split View/Slide Over | PR + release em dispositivo/emulador |
| Contrato (cliente) | Cliente gerado/validado contra `codigo/contratos` | Idem | PR |
| Instrumentado / UI ponta a ponta | Espresso/Compose + Gradle Managed Devices (API 30 e atual, RNF-COMPAT-001) | XCUITest em simulador iOS 26 (RNF-COMPAT-002) | Merge/dev; release |
| Links de convite | App Links verificados (RNF-ANDROID-COMPAT-002) | Universal Links (RNF-IOS-COMPAT-002) | Release, em `dev` e `prod` |
| Acessibilidade | Accessibility Test Framework/TalkBack manual | Accessibility Audit (XCUITest) + VoiceOver manual | PR (automático); release (manual) |
| Desempenho | Macrobenchmark (cold start, jank; RNF-DESEMP-005/007) | XCTest metrics | Release, dispositivo de referência |
| Tamanho do app | Verificação de tamanho no build | Idem | PR |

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
| Roteamento sob `/app` e SPA fallback | Teste de fumaça: `/`, `/app/`, `/app/qualquer-rota` (RNF-WEB-COMPAT-001) | dev, prod (sintético) |
| Cabeçalhos de segurança | Verificação automática (CSP, HSTS; RNF-SEG-011, RNF-ADMIN-SEG-004) | dev |
| Landing: SEO e SSG | Verificação de HTML pré-renderizado, metadados, sitemap (RNF-LANDING-SEO-001/DESEMP-002) | PR |
| Backoffice: autorização e MFA | E2E por papel de operador (`catalog-curator`, `support`, `assistant-auditor`, `platform-admin`; `01-requisitos-funcionais/05-backoffice`, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`) e MFA obrigatório (RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-002, RNF-SEG-015) | dev |

### 2.3 Serviços Lambda CQRS (`servicos-cqrs/*`)

| Camada | O que cobre | Estágio |
|---|---|---|
| Unidade de domínio | Agregados, regras `RN-*`, invariantes (ex.: nunca remover o último administrador). Meta de cobertura >= 70% (RNF-MANUT-005, em aberto) | PR |
| Rotas HTTP com `fastify.inject()` (Vitest) | Validação de entrada, autorização por claims, `Idempotency-Key`, erros RFC 9457 com `trace_id`, propagação de `traceparent`/`X-Correlation-Id` | PR |
| Handlers com DynamoDB local/emulado ou mocks da AWS SDK | Command-side, query-side, projeções, consumidores de evento | PR |
| Arquitetura e formato de log | `domain`/`application` sem `fastify`, `@aws-sdk/*`, `pino` (ADR-0033); linha de log do `@mfp/service-kit` com todos os campos obrigatórios e sem campos proibidos ([padrões](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md)) | PR |
| Template de serviço | `_template-servico` passa por typecheck e testes como qualquer serviço (ADR-0034) | PR |
| **Contrato** | Entradas e saídas dos handlers validadas contra `codigo/contratos` (ver 2.5) | PR |
| Autorização | Matriz papel x contrato: cada CMD/QRY testado com os papéis `admin`, `member`, `minor`, com a relação de responsável (`guardian`, claim `mfp:guardian_of`), com token de outra família e sem token (RNF-CQRS-SEG-001, RNF-SEG-008) | PR e dev |
| Idempotência e eventos | Mesmo command duas vezes; evento duplicado; falha com DLQ (RNF-CQRS-DISP-001/002, RNF-DISP-006) | dev |
| Consistência eventual | Atraso command → query medido (p95 <= 2 s, RNF-CQRS-CONS-001) | dev |
| Integração em `dev` | Pilhas reais (API Gateway, Lambda, DynamoDB, EventBridge, SQS) via URL do ambiente | dev |
| Carga e cold start | k6 (proposta); init duration (RNF-DESEMP-001/002/003) | dev, agendado |
| Segurança do convite | Entropia do token, expiração, uso único, resposta genérica para token inexistente (RNF-SEG-014) | dev |
| Privacidade | Exclusão/exportação ponta a ponta; TTL de retenção (RNF-PRIV-005/006/007, RNF-CQRS-PRIV-001) | dev, semestral em prod |

### 2.4 `api-agente`

Testes tradicionais (unidade do laço do agente, filtro de ferramentas por permissão, propagação do token, limites de custo/iterações, streaming pela borda) seguem o padrão 2.3, com `fastify.inject()` em `/invocations` e `/ping` (ADR-0033). A qualidade **do comportamento do modelo** é tratada em [`avaliacao-do-assistente`](../avaliacao-do-assistente/README.md), que é o portão específico para este componente. Testes de contrato do agente validam que **cada ferramenta** corresponde a um CMD/QRY publicado (`RF-IA-FERRAMENTAS-003`) e que o agente nunca chama dados diretamente (RNF-AGENTE-SEG-005).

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
| Tags e orçamento | Aspect de tags obrigatórias; Budget por conta (RNF-CUSTOS-003/005) | PR |
| Drift | Detecção semanal em `prod` (RNF-MANUT-001) | agendado |
| Política de regiões | SCP de regiões permitidas (ADR-0002, em aberto) | PR |

### 2.6.1 Segurança transversal

Varredura de segredos (gitleaks), dependências (Dependabot/Renovate + auditoria do gerenciador), análise estática (CodeQL, proposta) e varredura dinâmica básica da borda em `dev` (OWASP ZAP baseline, proposta). Pentest externo antes do lançamento: pergunta em aberto (`PQ-057` em `08-governanca/backlog/perguntas-em-aberto.md`).

### 2.7 Fim a fim (E2E) nos dois ambientes

| Ambiente | URL | O que roda | Quando |
|---|---|---|---|
| `dev` | `dev.my-family-pal.com` (`/app`, `/api`, `/agent`, `admin.dev.my-family-pal.com`) | Fumaça, E2E completo (web com Playwright; mobile em emulador/simulador contra a API `dev`), contrato, carga leve, segurança de borda, avaliação do assistente | Após cada deploy em `dev` (merge em `main`) |
| `prod` | `my-family-pal.com` (`/app`, `/api`, `/agent`, `admin.my-family-pal.com`) | **Somente** fumaça e sintéticos de leitura (CloudWatch Synthetics): rotas estáticas, `/.well-known/*`, saúde da API, login de conta de teste dedicada; sem criar dados reais de famílias | Contínuo (SLO) e após deploy |
| Futuros `test.`, `performance-test.` | `test.my-family-pal.com` etc. | `performance-test` receberia carga (k6) em escala; `test` receberia E2E pesado sem competir com `dev` | Sem retrabalho: só novo parâmetro |

Jornadas E2E mínimas da Fase 0 (todas derivadas dos RF): (1) primeiro login e criação de família; (2) convidar adulto, compartilhar link, aceitar em outro dispositivo/conta; (3) abrir link sem app instalado (fallback web e lojas); (4) adicionar menor sem conta e vincular conta depois; (5) promover/rebaixar administrador e sair da família; (6) mesmas ações pelo assistente, incluindo confirmação; (7) backoffice: buscar família e ver ação auditada.

### 2.8 Acessibilidade, dark mode, foldable/tablet, desempenho

| Tema | Automático | Manual | RNF |
|---|---|---|---|
| Acessibilidade | axe-core, Lighthouse, lint Android, Accessibility Audit iOS | TalkBack e VoiceOver por release; auditoria externa em aberto | RNF-USAB-001/004/006/009 |
| Dark mode | Snapshots por tema; contraste validado nos tokens (ADR-0025) | Revisão visual por release | RNF-USAB-002/003 |
| Foldable e tablet | Snapshots por classe de janela; testes de mudança de configuração | Aparelhos físicos ou nuvem (lista em aberto, `05-design/design-system/adaptatividade.md`) | RNF-USAB-007, RNF-COMPAT-004, ADR-0028 |
| Desempenho | Lighthouse CI; k6; Macrobenchmark; XCTest metrics | Dispositivo de referência (em aberto) | RNF-DESEMP-001 a 009 |

## 3. Ambientes onde cada teste roda

| Teste | Local/CI efêmero | `dev` | `prod` |
|---|---|---|---|
| Unidade, componente, snapshot, contrato, `cdk synth`/`cdk-nag`/snapshot de IaC, segurança estática | Sim (PR) | — | — |
| Integração com pilhas reais, autorização, idempotência, carga leve, E2E, segurança de borda, avaliação do assistente | — | Sim | Não |
| Fumaça, sintéticos, SLO, drift | — | Sim | Sim (somente leitura) |
| Desempenho em escala | — | Limitado | Nunca |
| Instrumentado mobile e acessibilidade manual | Emulador/simulador | Contra API `dev` | Verificação de release (build de produção) |

## 4. Portões de qualidade no CI

Alinhados a [`07-devops/ci-cd`](../../07-devops/ci-cd/README.md) e ao ADR-0009 (PR → merge em `main` → build único → deploy `dev` → testes → aprovação manual → deploy `prod` com canário e rollback por alarme).

| Portão | Posição | Critério para passar | Bloqueia |
|---|---|---|---|
| G1 — Pull request | Antes do merge | Lint e formatação; unidade; **testes de arquitetura** (RNF-MANUT-010); **toolchain e lockfile** (RNF-MANUT-011); **contrato de remotes MF**; cobertura do domínio >= limiar; **contratos** (validade e retrocompatibilidade); `cdk synth` + `cdk-nag` + snapshot; gitleaks; dependências sem vulnerabilidade crítica; axe/Lighthouse CI nos web; snapshots de UI; tamanho de bundle/app | Merge |
| G2 — Pós-deploy em `dev` | Após o merge | Fumaça; integração e autorização; E2E; segurança de borda; **avaliação do assistente** (limiares do [conjunto de avaliação](../avaliacao-do-assistente/README.md)); sintéticos | Promoção a `prod` |
| G3 — Aprovação para `prod` | Antes do deploy em prod | G2 verde; matriz de rastreabilidade sem RF da entrega em `NI`; change set do CloudFormation revisado (GitHub Environment `prod`); checklist de privacidade quando há dado pessoal novo | Deploy em `prod` |
| G4 — Deploy gradual em `prod` | Durante o deploy | Canário 10% por 5 a 10 min sem alarme de erro/latência | Rollback automático |
| G5 — Release de loja | Tag de release mobile | Instrumentados em API 30 e atual e iOS 26; macrobenchmark dentro da meta; checklist de acessibilidade manual; App Links/Universal Links verificados; rótulos de privacidade | Submissão às lojas |
| G6 — Agendado | Semanal/mensal | Drift de IaC; varredura de vulnerabilidades; teste de ambiente ocioso (custo); revisão de alertas | Abre issue; não bloqueia deploy |

## 5. Estrutura de testes no repositório (proposta)

Testes de um componente em `codigo/<tipo>/<componente>/tests/`; testes compartilhados (contrato entre componentes, E2E, avaliação do assistente) em um pacote `codigo/` próprio, a definir em [`codigo/README.md`](../../codigo/README.md). Este documento não cria código.

## Perguntas em aberto

- Quais dispositivos físicos ou serviço de nuvem para foldable/tablet e como medir desempenho (dispositivos de referência).
- Haverá teste de intrusão externo e auditoria externa de acessibilidade antes do lançamento?
- Ambiente `test` antes do lançamento ou `dev` + aprovação manual basta (`07-devops/ambientes`)?
- Cobertura mínima de 70% é adequada ao estágio (`RNF-MANUT-005`)?
- O custo de minutos de macOS no GitHub (testes iOS) entra no orçamento (`07-devops/ci-cd`)?

Todas consolidadas em [`08-governanca/backlog/perguntas-em-aberto.md`](../../08-governanca/backlog/perguntas-em-aberto.md).
