---
id: CODIGO-INFRA
status: em implementação
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 07-devops/infra-como-codigo, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [07-devops/ci-cd, codigo/ambiente-local]
atualizado: 2026-12-09
---

# codigo/infra

Infraestrutura como código do My Family Pal em **AWS CDK v2 (TypeScript)** ([ADR-0008](../../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md); confirmada pelo responsável, PQ-106). A app de ambiente (`bin/env.ts`) já existe para `dev`; a app `org`, `prod`, `agent`, `web-admin` e `observability` ainda não.

## Uso (dev)

Pré-requisitos: `aws sso login --profile mfp-dev`; `MFP_AWS_ACCOUNT_DEV` no `.env` da raiz (fora do Git); bundles dos serviços e builds web (`pnpm build` no serviço e em `apps/landing-page`, `apps/web-app/*`).

| Passo | Comando (em `codigo/infra`) |
|---|---|
| Conferir | `npx cdk synth -c env=dev` (a aspect de tags falha o synth se faltar tag obrigatória) |
| Deploy de backend | `npx cdk deploy -c env=dev --profile mfp-dev --all` |
| Deploy com a borda | `npx cdk deploy -c env=dev -c edge=true --profile mfp-dev --all` (exige `dev.my-family-pal.com` delegado: 4 registros NS do host `dev` no GoDaddy, saída `NameServers` de `mfp-dev-dns`) |

Pilhas: `mfp-dev-dns` (zona do subdomínio), `-data` (chave KMS), `-messaging` (barramento e arquivo), `-svc-identidade-familia-data` (tabelas), `-identity` (Cognito, Google, app clients, gatilhos), `-api` (HTTP API + autorizador JWT), `-svc-identidade-familia` (Lambdas, rotas, Pipe do outbox, SQS + DLQ do projetor), `-edge` (CloudFront + S3, `config.json`). Feitos fora do CDK, de propósito: segredo `mfp/dev/identity/google-client-secret` e parâmetro `/mfp/dev/auth/allowed-emails` (dados pessoais; valor editado à mão).

| Parâmetro | Valor |
|---|---|
| Região | **`us-east-1`**, única para todos os ambientes, inclusive o edge (CloudFront, ACM, WAF) ([ADR-0002](../../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md), PQ-067); o schema de `envs/` rejeita outra região |
| Orçamento (AWS Budgets) | `dev` **US$ 20/mês**, `prod` **US$ 50/mês** (PQ-068, RNF-CUSTOS-009), valor em `envs/<ambiente>.ts` (`budget.monthlyUsd`); o Budget de cada conta é criado pela app `org` na `mfp-management`, com alertas em 50%, 80% e 100% do real e 100% do previsto (RNF-CUSTOS-003) |
| `dev` restrito | `auth.restrictToAllowlist: true` em `envs/dev.ts` (gatilho Pre sign-up + allowlist no SSM, PQ-073); WAF com allowlist de IP opcional |

A documentação completa (princípios, configuração por ambiente, bootstrap, ordem de deploy, nomes e tags) está em [`07-devops/infra-como-codigo`](../../07-devops/infra-como-codigo/README.md). A arquitetura que este código implementa está em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md).

## Estrutura esperada

```
codigo/infra/
├── bin/          org.ts (organização) · env.ts (um ambiente, -c env=<nome>)
├── envs/         _schema.ts · org.ts · dev.ts · prod.ts   (região us-east-1, budget, auth.restrictToAllowlist)
├── lib/          org (inclui Budgets) · baseline · security · shared · edge · identity · data · messaging
│                 api · services/<servico> · agent · web · observability · constructs
├── aspects/      tags obrigatórias, retenção de logs, regras cdk-nag
└── test/         asserções e snapshots por pilha
```

## Comandos (previstos)

Na CI, estes comandos rodam no `ci-infra.yml` (synth, `cdk-nag`, diff) e os deploys nos `deploy-dev.yml`/`deploy-prod.yml` via `_cdk-deploy.yml` ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md); ainda não criados). Esta pasta ainda **não** é pacote do workspace pnpm de `codigo/` (pergunta 3 do [ADR-0034](../../03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md)). Os comandos abaixo usam `npm`/`npx` como referência; se a IaC entrar no workspace, viram `pnpm --filter <pacote-da-infra> ...` com o lockfile único e Node 26.14.0.

| Ação | Comando |
|---|---|
| Sintetizar um ambiente | `npx cdk synth -c env=dev` |
| Ver diferenças | `npx cdk diff -c env=prod` (role de plan via SSO/OIDC) |
| Implantar (só pelo pipeline em `prod`) | `npx cdk deploy -c env=dev --all` |
| Testes | `npm test` |
| App da organização | `npx cdk deploy -a "npx ts-node bin/org.ts"` (conta `mfp-management`, aprovação manual) |

## Regras

- Ambiente é parâmetro: nada específico de ambiente fora de `envs/`.
- Nenhum segredo neste diretório; o CDK cria recursos de segredo vazios e o valor é inserido fora do código.
- Toda pilha recebe as tags obrigatórias e passa no `cdk-nag`.
- Recursos com estado ficam em pilhas separadas, com retenção e proteção contra exclusão em `prod`.
- Definições de tabela e de assinatura de eventos dos serviços são as mesmas lidas pelo [ambiente local](../ambiente-local/README.md) (ADR-0035), para não divergirem.
- E-mails da allowlist de `dev` não entram aqui: o CDK cria o parâmetro SSM vazio.
