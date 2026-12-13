---
id: RNF-MANUT
status: proposto
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README, ADR-0031, ADR-0032, ADR-0033, ADR-0034]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-08
---
# manutenibilidade

## Descrição

Facilidade de evoluir e operar o sistema com equipe pequena: toda infraestrutura como código, ambientes reproduzíveis e o ambiente tratado como parâmetro (`prod`, `dev`, depois `test.`, `performance-test.`). Código em `codigo/` (monorepo). Decisões de IaC em `03-arquitetura/01-sistema/07-infraestrutura/`. Clientes e serviços são divididos em módulos técnicos e de domínio com camadas hexagonais; o catálogo de módulos, as regras de dependência e as versões de toolchain de cada plataforma estão em [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (ADR-0031 a ADR-0034).

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-MANUT-001 | 100% da infraestrutura é código (IaC) | % de recursos criados fora da IaC | 0 recursos manuais (exceto bootstrap documentado da organização) | Detecção de drift (CloudFormation/Terraform plan) semanal | infra | proposto |
| RNF-MANUT-002 | O ambiente é um parâmetro | Passos para criar ambiente | Novo ambiente = nova conta + arquivo de parâmetros + um comando de pipeline; sem editar código de stack | Criar ambiente efêmero no CI/CD | infra | proposto |
| RNF-MANUT-003 | Ambientes são reproduzíveis | Diferença entre ambientes | Mesmo código de IaC e mesmos artefatos em todos; diferenças só em parâmetros versionados | Comparação de planos entre `dev` e `prod` | infra | proposto |
| RNF-MANUT-004 | Deploy automatizado e promoção entre ambientes | Frequência/lead time | `dev` automático por merge; `prod` com aprovação; lead time commit->dev <= 30 min | Métricas do pipeline | todos | proposto |
| RNF-MANUT-005 | Qualidade de código e testes automatizados | Cobertura, lint | Cobertura >= 70% em domínio dos serviços (proposta), lint e formatação obrigatórios no CI; build quebra em violação. Na fundação (iteração 06), `pnpm -r lint` só roda a checagem de arquitetura: não há lint de estilo/formatação nos projetos JS/TS porque o typescript-eslint não suporta o TypeScript 7 nativo (ADR-0034); cobertura ainda não é medida | CI | todos | proposto |
| RNF-MANUT-006 | Contratos CQRS versionados e testados | Testes de contrato | 100% de commands/queries/eventos têm schema em `codigo/contratos/`; verificação de compatibilidade no CI | CI | servicos-cqrs, api-agente | proposto |
| RNF-MANUT-007 | Dependências atualizadas e com varredura de vulnerabilidades | Idade/CVEs | Sem CVE crítico/alto > 14 dias; atualização automatizada (Dependabot/Renovate) | CI, varredura agendada | todos | proposto |
| RNF-MANUT-008 | Documentação e runbooks atualizados | Cobertura | Cada componente com ficha e runbook em `04-componentes/<c>/docs`; revisão a cada mudança relevante | Revisão de PR | todos | proposto |
| RNF-MANUT-009 | Feature toggles com ciclo de vida | Toggles obsoletos | Cada toggle com dono e data de remoção; sem toggle > 90 dias sem revisão | Relatório mensal | todos | proposto |
| RNF-MANUT-010 | Regras de dependência entre módulos e camadas (R1–R6 de `09-modulos-e-camadas`) verificadas automaticamente | Violações no ramo principal | 0 violações; 100% dos módulos de domínio cobertos pelo teste de arquitetura da plataforma | Teste de arquitetura no portão G1: `./gradlew verifyArchitecture` (task Gradle própria) no Android; `scripts/verify.sh` (manifests + imports) no iOS; teste Vitest de imports (`pnpm -r lint`) nos frontends; `tests/architecture.test.ts` em `pnpm test` nos serviços. Detalhe por plataforma em [`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras); PR com violação não faz merge | app-android, app-ios, web-app, web-admin-app, landing-page, servicos-cqrs, api-agente | proposto |
| RNF-MANUT-011 | Toolchain e dependências fixadas e reprodutíveis | Versões flutuantes; divergência entre máquinas e CI | 0 dependências com faixa (`^`, `~`, `+`, `latest`) em `dependencies`/`devDependencies` (`peerDependencies` de pacotes internos podem usar faixa, só para declarar compatibilidade); Node 26.14.0 em `.nvmrc` + `engines`; um único `codigo/pnpm-lock.yaml` com instalação congelada; Gradle wrapper + version catalog; `.swift-version` + `Package.resolved` | Verificação no CI (lint de `package.json` e do version catalog; `pnpm install --frozen-lockfile`; versão do Node/Swift/Gradle conferida no início do job) | todos | proposto |
| RNF-MANUT-012 | Política de atualização de versões | Defasagem em relação à última versão estável | Patch/minor: PR automatizado e agrupado por ecossistema, no máximo 30 dias de defasagem; segurança: RNF-MANUT-007 (14 dias); major de Node, React, TypeScript, Fastify, webpack/Vite, pnpm, Kotlin, AGP/Gradle ou Swift: revisão do ADR correspondente (ADR-0031 a 0034) e atualização de `09-modulos-e-camadas` | Relatório mensal da ferramenta de atualização; revisão de PR | todos | proposto |
| RNF-MANUT-013 | Novo módulo de domínio sem tocar outros domínios | Arquivos de outros módulos de domínio alterados ao criar um módulo | 0 (só composição — app/shell/`main` — e módulos `core` quando faltar contrato), seguindo a receita de `09-modulos-e-camadas` | Revisão do PR de criação do módulo + teste de arquitetura | app-android, app-ios, web-app, web-admin-app | proposto |
| RNF-MANUT-014 | Verificação mobile local com evidência no PR; CI sem Mac nem emulador | Origem da evidência | Todo PR de `app-android`/`app-ios` anexa a evidência de testes com emulador/simulador (logs, screenshots, vídeos/relatórios) conforme o template de PR da aplicação (Definition of Done); a CI roda apenas lint, testes JVM/pacotes e build que não dependem de Mac, emulador ou simulador; build de loja é local; ambiente local completo para mudanças transversais ([ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md), [ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)) | Revisão de PR (checklist do template); estrutura de `.github/workflows` | app-android, app-ios | proposto |
| RNF-MANUT-015 | **(HARD)** Todo o código é gerado em inglês (decisão do responsável, revisão r01 de `06-landing-page`, 2026-12-08) | Identificadores, nomes de arquivos e pastas de código, rotas e URLs, chaves de i18n, nomes de contratos, eventos, tabelas e métricas, comentários novos, mensagens de log e de commit | 100% em inglês no código novo ou alterado; só textos de interface (nos arquivos de tradução en-US e pt-BR) e documentação (em português, fora de `codigo/`) ficam em outro idioma; identificadores antigos em português são migrados (PQ-239) | Revisão de PR (checklist do template da aplicação); testes de rotas por app (RNF-I18N-010); auditoria de requisitos | todos | proposto |
| RNF-MANUT-016 | **E2E caixa preta** (decisão do responsável, 2026-12-13, ADR-0066): Maestro e Playwright rodam contra o ambiente real, sem nenhum mock, sempre a partir de uma conta vazia criada pelo pré-voo, com jornadas otimizadas para o máximo de cenários por iteração e a **cobertura mais alta possível dos cenários dos RFs aprovados**, registrada na matriz de cobertura E2E do módulo. Simulados só nos testes de unidade, componente e estado | Usos de simulado no E2E; jornadas que dependem de dado pré-existente; contas de teste que sobram | 0 fluxos Maestro ou specs Playwright de E2E com variante `mock`, `dev.fakeAdapters`, `mfp.*`, `page.route` ou `x-dev-actor`; 100% das jornadas começam por `CreateTestAccount` e terminam apagando as contas; nenhuma conta de teste com mais de 24 h em `dev`; cenário novo entra numa jornada existente sempre que o estado dela servir; 100% dos cenários dos RFs aprovados com linha na matriz (`coberto` ou `nao-coberto` com motivo da lista do ADR-0066); cobertura E2E dos cenários alcançáveis ≥ 90% por módulo e plataforma (proposta) | Checagem automática `codigo/e2e-mobile/scripts/check-black-box.mjs` e `codigo/e2e-web` (`pnpm --filter @mfp/e2e-web lint`) no CI; revisão de PR pela [estratégia de testes §2.7](../../../06-qualidade/estrategia-de-testes/README.md#27-fim-a-fim-e2e-caixa-preta); G0 da auditoria de desenvolvimento | app-android, app-ios, web-app, servico-identidade-familia | proposto |

## Cenários de qualidade

### Cenário 1: novo ambiente de teste
- Fonte: equipe decide criar `test.my-family-pal.com`.
- Resposta: nova conta em `Workloads/NonProd`, arquivo de parâmetros e execução do pipeline; sem alterar stacks.
- Medida: RNF-MANUT-002 (<= 1 dia de trabalho).

## Estratégia de verificação

Pipeline de IaC com plan/diff em PR, detecção de drift, criação periódica de ambiente efêmero, métricas DORA simplificadas. Modularização e versões (RNF-MANUT-010 a 013): testes de arquitetura e verificações de toolchain no portão G1 ([`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md)); jobs de CI em [`07-devops`](../../../07-devops/README.md).

## Componentes afetados

`codigo/infra` e todos os componentes (pipeline, testes, contratos).

## Perguntas em aberto

- Ferramenta de IaC (CDK, Terraform/OpenTofu, SST) depende de ADR de infraestrutura; os requisitos valem para qualquer uma.
- Meta de cobertura de 70% é adequada para o estágio atual?
- Ferramenta de atualização automática (Renovate ou Dependabot) e defasagem máxima de 30 dias para patch/minor (RNF-MANUT-012) são adequadas?
