---
id: CODIGO-INFRA
status: em implementação
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md, 03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 07-devops/infra-como-codigo, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [07-devops/ci-cd, codigo/ambiente-local]
atualizado: 2026-12-24
---

# codigo/infra

Infraestrutura como código do My Family Pal em **AWS CDK v2 (TypeScript)** ([ADR-0008](../../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md); confirmada pelo responsável, PQ-106). Três apps: a de ambiente (`bin/env.ts`, hoje só `dev`), a da organização (`bin/org.ts`, conta de gerenciamento) e a das contas de suporte (`bin/platform.ts`, `mfp-security` e `mfp-shared`). Ainda faltam `envs/prod.ts` e as pilhas `agent`, `web-admin` e `observability`.

## Uso (dev)

Pré-requisitos: `aws sso login --profile mfp-dev`; `MFP_AWS_ACCOUNT_DEV` no `.env` da raiz (fora do Git); bundles dos serviços e builds web (`pnpm build` no serviço e em `apps/landing-page`, `apps/web-app/*`).

| Passo | Comando (em `codigo/infra`) |
|---|---|
| Conferir | `npx cdk synth -c env=dev` (a aspect de tags falha o synth se faltar tag obrigatória) |
| Deploy de backend | `npx cdk deploy -c env=dev --profile mfp-dev --all` |
| Deploy com a borda | `npx cdk deploy -c env=dev -c edge=true --profile mfp-dev --all` (exige `dev.my-family-pal.com` delegado: 4 registros NS do host `dev` no GoDaddy, saída `NameServers` de `mfp-dev-dns`) |

Pilhas: `mfp-dev-dns` (zona do subdomínio), `-data` (chave KMS), `-messaging` (barramento e arquivo), `-svc-identidade-familia-data` (tabelas), `-identity` (Cognito, Google, app clients, gatilhos), `-backoffice-identity` (pool dos operadores com MFA obrigatório, passkey e autenticador, ADR-0060; só em dev por ora), `-backoffice-data` e `-backoffice-api` (tabelas, API administrativa e funções do `servico-backoffice`), `-mcp-backoffice` (servidor MCP do backoffice, em duas rotas da API administrativa, ADR-0062), `-backoffice-web` (painel dos operadores no Amplify Hosting, em `admin.dev.my-family-pal.com`, com a API administrativa em `/api` e o servidor MCP em `/mcp`; só em dev, provisória até o edge, DEC-1200), `-api` (HTTP API + autorizador JWT), `-svc-identidade-familia` (Lambdas, rotas, Pipe do outbox, SQS + DLQ do projetor), `-svc-saude-data` e `-svc-saude` (o mesmo para o `servico-saude`: tabelas com a chave do ambiente, rotas `/api/health/...`, projetor assinando `mfp.health.*` e `mfp.family.*`; tag `sensitive-health`; peças comuns em `lib/services/cqrs-service.ts`), `-svc-tarefas-e-calendario-data` e `-svc-tarefas-e-calendario` (o mesmo para o `servico-tarefas-e-calendario`: rotas `/api/planner/...`, projetor assinando `mfp.planner.*` e `mfp.family.*`; também a função que pede os lembretes), `-svc-notificacoes-data` e `-svc-notificacoes` (o `servico-notificacoes`, ADR-0089: uma tabela e a chave dos títulos dos lembretes; rotas `/api/notifications/...`, uma fila de pedidos e uma de envios, com um agendamento do EventBridge Scheduler por lembrete; sem `push` em `envs` nada é enviado; é implantada antes da `-svc-tarefas-e-calendario`), `-svc-lista-de-espera-data` (tabela `-write` e segredo do HMAC da lista de espera) e `-svc-lista-de-espera` (rotas públicas da lista, Pipe do outbox, e-mail de confirmação pelo SES, bounces e reclamações, identidade SES com DKIM; ADR-0037), `-svc-agente-data` e `-svc-agente` (assistente, só nos ambientes com `assistant` na configuração: tabela, Lambda e API Gateway REST com resposta em streaming, plano B do ADR-0007; com `assistant.model`, também o filtro de conteúdo do Bedrock, a permissão de chamar só aquele modelo e o painel `mfp-<env>-assistente`; o id da API vai para o parâmetro `/mfp/<env>/agent/api-id`, lido pelo `-preview`), `-mcp-membros` (servidor MCP dos membros, só onde há `auth.memberMcp`: duas rotas da API pública, tabela e a API `mfp-<env>-mcp-api`, que só aceita o token derivado; ADR-0084), `-ci-runners` (runners do GitHub Actions em EC2, só em dev, `DEC-1652`), `-edge` (CloudFront + S3, `config.json`), `-preview` (provisória: Amplify Hosting com os mesmos arquivos e proxy de `/api/*`, enquanto a conta não pode usar CloudFront; remover quando o edge subir). Em dev o `-preview` é implantado pelo deploy-dev a cada merge na main, com a landing e o web-app. Em prod ele faz parte do pipeline (`preview.inPipeline`), serve a landing e o web-app (`/app/`, DEC-166; sem os módulos de `webApp.hiddenModules`, DEC-167) no apex, publicado pelo deploy-prod com aprovação do responsável, e grava os registros do domínio (validação do certificado, `A` alias do apex, `www`) na zona apex da `mfp-shared` pela role `mfp-dns-prod-writer`, num custom resource que espera o domínio ficar `AVAILABLE` (até 2 h); os CNAMEs do DKIM do SES de prod vão pela mesma role. Feitos fora do CDK, de propósito: segredos `mfp/dev/identity/google-client-secret` e `mfp/dev/ci-runners/github-token`, e parâmetro `/mfp/dev/auth/allowed-emails` (dados pessoais; valor editado à mão).

| Parâmetro | Valor |
|---|---|
| Região | **`us-east-1`**, única para todos os ambientes, inclusive o edge (CloudFront, ACM, WAF) ([ADR-0002](../../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md), PQ-067); o schema de `envs/` rejeita outra região |
| Orçamento (AWS Budgets) | `dev` **US$ 40/mês**, `prod` **US$ 50/mês** (PQ-068, RNF-CUSTOS-009), valor em `envs/<ambiente>.ts` (`budget.monthlyUsd`); o Budget de cada conta é criado pela app `org` na `mfp-management`, com alertas em 50%, 80% e 100% do real e 100% do previsto (RNF-CUSTOS-003) |
| Tela de login | `auth.loginPages` em `envs/*.ts`: `managed` em `dev`, `classic` em `prod` até o responsável aprovar a troca (`DEC-947`) |
| `dev` restrito | `auth.restrictToAllowlist: true` em `envs/dev.ts` (gatilho Pre sign-up + allowlist no SSM, PQ-073); WAF com allowlist de IP opcional |

A documentação completa (princípios, configuração por ambiente, bootstrap, ordem de deploy, nomes e tags) está em [`07-devops/infra-como-codigo`](../../07-devops/infra-como-codigo/README.md). A arquitetura que este código implementa está em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md).

## Apps da organização e das contas de suporte (ADR-0001)

| App | Pilha | Conta | O que tem |
|---|---|---|---|
| `org` | `mfp-org-structure` | gerenciamento | OUs e contas-membro (importadas, sempre retidas) |
| `org` | `mfp-org-identity` | gerenciamento | Permission sets `ReadOnly`, `Developer`, `PlatformAdmin`, `SecurityAudit`, `BreakGlass` (1 h), `Billing` e as atribuições do administrador (as que existem são importadas) |
| `org` | `mfp-org-billing` | gerenciamento | Budgets `mfp-dev-mensal` (US$ 40) e `mfp-prod-mensal` (US$ 50) e o Cost Anomaly Detection (US$ 5 e 40%), importados |
| `org` | `mfp-org-services` | gerenciamento | Tipos de política (SCP, RCP, tag), acesso confiável de CloudTrail, GuardDuty, Access Analyzer, IAM e Identity Center, `mfp-security` como administradora delegada, gestão centralizada de root, StackSets da organização |
| `org` | `mfp-org-guardrails` | gerenciamento | SCPs, RCPs e tag policy de `contas-e-isolamento` §2, anexadas conforme `guardrails.stage` (`detached` → `nonprod` → `all`; hoje `detached`) |
| `org` | `mfp-org-baseline` | gerenciamento | StackSets `mfp-cdk-bootstrap` (security, shared, prod; a dev já tinha bootstrap manual) e `mfp-baseline` (OIDC do GitHub, `mfp-ci-plan`, `mfp-ci-deploy`, S3 Block Public Access da conta, encaminhamento de alarmes) em todas as contas-membro |
| `org` | `mfp-org-management` | gerenciamento | OIDC e roles de CI da própria conta (Environment `org`), trilha organizacional `mfp-org-trail` e alarmes de root, BreakGlass e mudanças na organização |
| `platform` | `mfp-security-audit` | `mfp-security` | Bucket de log archive com chave KMS (1 ano), GuardDuty da organização (só a proteção básica), Access Analyzer da organização, barramento e tópico de alarmes por e-mail |
| `platform` | `mfp-shared-dns` | `mfp-shared` | Zona apex `my-family-pal.com` (autoritativa desde a troca de servidores de nome no GoDaddy), delegação NS de `dev`, CAA, MX nulo, SPF e DMARC, e a role `mfp-dns-prod-writer` (apex, `www`, `admin`, `auth`, validações do ACM e os CNAMEs `*._domainkey` do DKIM do SES) |
| `platform` | `mfp-shared-loads` | `mfp-shared` | Bucket das cargas que não cabem no git (ADR-0074, `DEC-1711`), lido por `dev` e `prod`, com alarme de volume baixado (`DEC-1715`), e a role `mfp-load-publisher`, que só o workflow `publicar-carga.yml` usa, no Environment `platform`, e que só escreve |

Valores privados (IDs de conta, OUs, Identity Center, e-mails) vêm do `.env` da raiz (modelo em [`.env.example`](../../.env.example)); `scripts/org-import-mapping.ts --env` descobre a maioria. Com `MFP_PLACEHOLDER_IDS=1` (testes e CI de PR) tudo vira ID fictício. Primeira execução, import e ordem de deploy: [`07-devops/infra-como-codigo` §4.1](../../07-devops/infra-como-codigo/README.md#41-adoção-da-organização-criada-à-mão-e-ordem-de-deploy).

## Estrutura

```
codigo/infra/
├── bin/          env.ts (um ambiente, -c env=<nome>) · org.ts (organização) · platform.ts (security e shared)
├── envs/         _schema.ts · dev.ts · _org-schema.ts · org.ts · _vars.ts (valores do .env e IDs fictícios)
├── lib/          dns · data · messaging · identity · api · edge · services/<servico> (ambiente)
│                 org/ (estrutura, Identity Center, billing, serviços, guardrails, StackSets, gerenciamento)
│                 baseline/ (template do StackSet, acesso de CI, eventos de segurança, template do cdk bootstrap)
│                 platform/ (auditoria na mfp-security, DNS apex na mfp-shared)
├── aspects/      tags obrigatórias, observabilidade e NoLocalModeGuard (nenhuma Lambda em modo local, ADR-0067)
├── scripts/      org-import-mapping.ts (mapeamento do cdk import, fora do repositório), verificar-sem-mock.ts (checagem de artefatos, ADR-0067)
└── test/         asserções das apps org e platform (vitest)
```

## Comandos

Na CI: `ci-infra.yml` (typecheck, testes, synth com `cdk-nag`, `cdk diff` no PR via `mfp-ci-plan`, drift semanal), `deploy-dev.yml`, `deploy-prod.yml` e `deploy-platform.yml` via `_cdk-deploy.yml` ([`07-devops/ci-cd`](../../07-devops/ci-cd/README.md) §3.5). Localmente, em `codigo/infra`:

| Ação | Comando |
|---|---|
| Testes e tipos | `pnpm test` · `pnpm typecheck` |
| Synth (com `cdk-nag` nas três apps) | `pnpm synth` · `pnpm synth:org` · `pnpm synth:platform` |
| Diff da organização | `npx cdk diff -a "node bin/org.ts" --profile <admin da gerenciamento>` |
| Mapeamento do import | `node scripts/org-import-mapping.ts --profile <admin da gerenciamento> --out <pasta fora do repositório>` |
| Checar um artefato antes de publicar | `node scripts/verificar-sem-mock.ts [--env dev\|prod] <dist, cdk.out, .zip, .apk, .aab, .ipa ou .app>` |
| Atualizar o template do bootstrap | `pnpm bootstrap-template` (ao subir a versão do `aws-cdk`) |

## Regras

- Ambiente é parâmetro: nada específico de ambiente fora de `envs/`.
- Nenhum segredo neste diretório; o CDK cria recursos de segredo vazios e o valor é inserido fora do código.
- Toda pilha recebe as tags obrigatórias; as apps de ambiente, `org` e `platform` passam no `cdk-nag` (achado sem justificativa falha o synth). Na app de ambiente, os achados aceitos e o motivo de cada um ficam em `lib/nag.ts`, e `test/environment-stacks.test.ts` confere o que as justificativas amplas prometem: `Resource: "*"` só nas ações sem permissão por recurso, a lista exata de rotas públicas, quem escreve a tabela de escrita e DLQ e TLS em toda fila.
- Recursos importados da organização (OUs, contas, permission sets, Budgets) são sempre retidos: apagar a pilha nunca fecha conta nem remove OU. Os IDs lógicos de `lib/org/ids.ts` não mudam.
- SCP/RCP só sobe de estágio (`guardrails.stage`) com o ok explícito do responsável.
- Recursos com estado ficam em pilhas separadas, com retenção e proteção contra exclusão em `prod`.
- Definições de tabela e de assinatura de eventos dos serviços são as mesmas lidas pelo [ambiente local](../ambiente-local/README.md) (ADR-0035), para não divergirem.
- E-mails da allowlist de `dev` não entram aqui: o CDK cria o parâmetro SSM vazio.
- Nenhum código simulado vai para uma conta ([ADR-0067](../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)): o synth recusa Lambda com `STORE=memory`, `TOKEN_CIPHER=local`, `MAILER=memory`, `SEED_SAMPLE_FAMILY` ou `SERVICE_ENV=local|test` (`aspects/no-local-mode-guard.ts`), e `lib/paths.ts` passa cada bundle de serviço e `dist/` web por `scripts/verificar-sem-mock.ts` antes de virar asset. `test/sem-mock.test.ts` sintetiza dev e prod e exige a montagem limpa.
