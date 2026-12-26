---
id: ARQ-INFRA-IAC-CICD
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md, 03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md, 03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, codigo/infra, .github/workflows, 98-prompt/2026-12-13-001-diagrama-iac-e-ci-cd.md]
afeta: [07-devops/ci-cd, 07-devops/infra-como-codigo, codigo/infra]
atualizado: 2026-12-24
---

# IaC e esteira de CI/CD — diagrama arquitetural

Este documento mostra, em diagramas, **o que existe hoje** em [`codigo/infra`](../../../codigo/infra/README.md) (AWS CDK v2 em TypeScript, [ADR-0008](../02-decisoes-adr/0008-iac-aws-cdk-typescript.md)) e em [`.github/workflows`](../../../.github/workflows/README.md) (GitHub Actions com OIDC, [ADR-0009](../02-decisoes-adr/0009-ci-cd-github-actions-oidc.md)): quais apps CDK existem, que pilhas cada uma cria e em qual conta da organização ([ADR-0001](../02-decisoes-adr/0001-estrategia-multi-conta-aws.md)), e como os workflows chegam a essas contas. Não traz decisão nova: a decisão está nas ADRs, o como fazer está em [`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md) e [`07-devops/infra-como-codigo`](../../../07-devops/infra-como-codigo/README.md). Se o código mudar, vale o código e este documento é atualizado.

Região única: `us-east-1` para tudo, inclusive o edge ([ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)).

## 1. Visão de conjunto: repositório, esteira e contas

```mermaid
flowchart LR
  subgraph GH["GitHub: titsch-guilherme/my-family-pal"]
    direction TB
    CODE["codigo/infra<br/>apps CDK: env · org · platform"]
    WF["workflows<br/>ci-infra · deploy-dev · deploy-prod<br/>deploy-platform · _cdk-deploy"]
    SEC["segredos MFP_DOTENV e MFP_ARTIFACT_KEY<br/>variável MFP_CI_AWS_READY"]
    ENVS["Environments com aprovação<br/>dev (sem revisor) · prod · org · platform"]
  end

  OIDC(["token OIDC do GitHub<br/>sem access key"])

  subgraph ORG["AWS Organizations (us-east-1)"]
    direction TB
    subgraph ROOT["Root"]
      MGMT["mfp-management<br/>app org"]
      subgraph OUSEC["OU Security"]
        SECACC["mfp-security<br/>app platform"]
      end
      subgraph OUINF["OU Infrastructure"]
        SHARED["mfp-shared<br/>app platform"]
      end
      subgraph OUWL["OU Workloads"]
        subgraph OUNP["OU NonProd"]
          DEVACC["mfp-dev<br/>app env -c env=dev"]
        end
        subgraph OUPROD["OU Prod"]
          PRODACC["mfp-prod<br/>app env -c env=prod"]
        end
      end
      SUSP["OU Suspended<br/>deny-all"]
    end
  end

  CODE --> WF
  SEC --> WF
  WF --> OIDC
  ENVS -. "condição da role mfp-ci-deploy" .-> OIDC
  OIDC -- "mfp-ci-plan / mfp-ci-deploy" --> MGMT
  OIDC -- "mfp-ci-plan / mfp-ci-deploy" --> SECACC
  OIDC -- "mfp-ci-plan / mfp-ci-deploy" --> SHARED
  OIDC -- "mfp-ci-plan / mfp-ci-deploy" --> DEVACC
  OIDC -- "mfp-ci-plan / mfp-ci-deploy" --> PRODACC
```

Toda conta tem o mesmo par de roles de CI (construct [`CiAccess`](../../../codigo/infra/lib/baseline/ci-access.ts)), criado pelo StackSet `mfp-baseline` nas contas-membro e pela pilha `mfp-org-management` na conta de gerenciamento:

| Role | Quem pode assumir | O que pode |
|---|---|---|
| `mfp-ci-plan` | Pull requests e a branch `main` do repositório (subject exato, também na forma imutável com IDs) | `ReadOnlyAccess` menos leituras de dados (DynamoDB, logs, Cognito, SQS, segredos, `kms:Decrypt`, objetos S3 fora dos assets do CDK) e a role `lookup` do bootstrap. Serve a `cdk diff` e `cdk drift` |
| `mfp-ci-deploy` | Só o GitHub Environment da conta (`dev`, `prod`, `org` ou `platform`); as regras de aprovação ficam no Environment | Só assumir as roles do bootstrap do CDK da própria conta (`deploy`, `file-publishing`, `image-publishing`, `lookup`), que fazem o deploy |

## 2. IaC: apps CDK, pilhas e contas de destino

```mermaid
flowchart TB
  subgraph REPO["codigo/infra"]
    direction LR
    CFG["envs/<br/>org.ts · dev.ts · prod.ts<br/>_schema.ts · _org-schema.ts · _vars.ts (.env)"]
    ASP["aspects/required-tags<br/>cdk-nag em org e platform"]
    BORG["bin/org.ts"]
    BPLAT["bin/platform.ts"]
    BENV["bin/env.ts -c env=dev|prod"]
  end

  CFG --> BORG & BPLAT & BENV
  ASP -.-> BORG & BPLAT & BENV

  subgraph MG["mfp-management"]
    direction TB
    S1["mfp-org-structure<br/>OUs e contas (importadas, retidas)"]
    S2["mfp-org-identity<br/>Identity Center: permission sets e atribuições"]
    S3["mfp-org-billing<br/>Budgets dev US$ 40 · prod US$ 50<br/>Cost Anomaly Detection"]
    S4["mfp-org-services<br/>tipos de política, acesso confiável,<br/>administrador delegado = mfp-security"]
    S5["mfp-org-guardrails<br/>SCPs, RCPs, tag policy por estágio"]
    S6["mfp-org-baseline<br/>StackSets mfp-cdk-bootstrap e mfp-baseline"]
    S7["mfp-org-management<br/>OIDC e roles de CI, trilha mfp-org-trail,<br/>alarmes de root, BreakGlass e organização"]
  end

  subgraph SE["mfp-security"]
    P1["mfp-security-audit<br/>log archive com KMS (1 ano), cópia da trilha do backoffice, GuardDuty da org,<br/>Access Analyzer da org, barramento mfp-security-alerts e e-mail"]
  end

  subgraph SH["mfp-shared"]
    P2["mfp-shared-dns<br/>zona apex my-family-pal.com, NS de dev, CAA,<br/>role mfp-dns-prod-writer"]
    P3["mfp-shared-loads<br/>bucket das cargas grandes (ADR-0074),<br/>role mfp-load-publisher"]
  end

  subgraph MEMBERS["contas-membro (via StackSets)"]
    BL["mfp-baseline: OIDC, mfp-ci-plan, mfp-ci-deploy,<br/>S3 Block Public Access, encaminhamento de alarmes"]
    BS["mfp-cdk-bootstrap: security, shared, prod<br/>(dev teve bootstrap manual)"]
  end

  subgraph DV["mfp-dev / mfp-prod (mesmo código, config diferente)"]
    direction TB
    E1["mfp-ENV-dns<br/>zona dev.my-family-pal.com (só dev)"]
    E2["mfp-ENV-data<br/>chave KMS"]
    E3["mfp-ENV-messaging<br/>barramento e arquivo"]
    E4["mfp-ENV-svc-identidade-familia-data<br/>tabelas DynamoDB"]
    E5["mfp-ENV-identity<br/>Cognito, Google federado, app clients, gatilhos"]
    E6["mfp-ENV-api<br/>HTTP API + autorizador JWT"]
    E7["mfp-ENV-svc-identidade-familia<br/>Lambdas, rotas, Pipe do outbox, SQS + DLQ"]
    E8["mfp-ENV-edge -c edge=true<br/>CloudFront + S3 (bloqueado)"]
    E9["mfp-ENV-preview -c preview=true<br/>Amplify Hosting, ponte provisória"]
    E10["mfp-ENV-backoffice-web (só dev)<br/>painel em admin.dev, ponte provisória"]
    E2 --> E4 --> E5 --> E6 --> E7
    E3 --> E7
  end

  BORG --> S1 & S2 & S3 & S4 & S5 & S6 & S7
  S6 --> BL & BS
  BPLAT --> P1
  BPLAT --> P2
  BENV --> E1 & E2 & E3
  P2 -. "delegação NS" .-> E1
  P2 -. "prod grava registros na zona apex" .-> DV
  BL -. "alarmes de segurança" .-> P1
  S7 -. "alarmes da organização" .-> P1
```

Leitura do diagrama:

- **Três apps CDK, três ciclos de vida.** `org` e `platform` mudam pouco e só sobem por `deploy-platform.yml` ou à mão com SSO; a app de ambiente (`env`) sobe a cada merge em `dev` e é promovida para `prod`. Ambiente é parâmetro: nada específico de ambiente fora de `envs/`.
- **Recursos da organização são importados e retidos.** OUs, contas, permission sets e Budgets foram criados à mão e adotados com `cdk import` ([`infra-como-codigo` §4.1](../../../07-devops/infra-como-codigo/README.md#41-adoção-da-organização-criada-à-mão-e-ordem-de-deploy)); apagar a pilha nunca fecha conta nem remove OU.
- **Guardrails por estágio** (`guardrails.stage` em `envs/org.ts`: `detached` → `nonprod` → `all`). Cada subida de estágio exige o ok explícito do responsável. Anexos: na raiz, `deny-leave-organization`, `protect-audit-trail`, `region-allowlist` e `protect-baseline-roles`; em `Workloads`, sem usuários IAM nem chaves, sem S3 público; `deny-root-user` fora da gerenciamento; `protect-kms-keys` em `Prod`; `deny-all` em `Suspended`; RCP `org-only-access` em `Workloads` e `Security`.
- **DNS.** A zona apex fica na `mfp-shared`; `dev.my-family-pal.com` é uma zona da `mfp-dev`, delegada por NS; `prod` não tem zona própria e grava na apex pela role `mfp-dns-prod-writer`. A zona só passa a valer na internet depois da troca de servidores de nome no GoDaddy, passo à parte que exige o ok do responsável ([`07-devops/dominio-e-dns`](../../../07-devops/dominio-e-dns/README.md)).
- **Fora do CDK, de propósito:** o valor do segredo do cliente Google (`mfp/<env>/identity/google-client-secret`) e a allowlist de e-mails de `dev` (`/mfp/dev/auth/allowed-emails`), por serem segredo e dado pessoal. O CDK cria o recurso vazio.

## 3. Esteira de CI/CD da infraestrutura

```mermaid
flowchart TB
  PR(["Pull request para main"])
  MERGE(["Merge em main<br/>caminhos de infra, serviços, contratos, lockfile"])
  MANUALP(["workflow_dispatch<br/>alvo org | security | shared"])
  MANUALPR(["workflow_dispatch<br/>SHA já implantado em dev"])
  CRON(["Agendado<br/>segunda 09:17 UTC"])

  subgraph CI["ci-infra.yml"]
    direction TB
    CH["changes<br/>só segue se a mudança toca infra"]
    VE["verify<br/>typecheck · vitest ·<br/>synth env=dev, org, platform com IDs fictícios<br/>cdk-nag no synth de org e platform"]
    DI["diff (matriz dev · org · security · shared)<br/>cdk diff via mfp-ci-plan<br/>comentário no PR sem IDs nem e-mails"]
    DR["drift<br/>cdk drift --fail em dev"]
    RE["resultado<br/>check obrigatório"]
    CH --> VE & DI
    VE & DI --> RE
  end

  subgraph DD["deploy-dev.yml"]
    direction TB
    SY["synth único por SHA<br/>env=dev e env=prod<br/>cdk.out cifrado (30 dias)"]
  end

  subgraph DP["deploy-prod.yml"]
    direction TB
    CK["check<br/>deploy-dev com sucesso para o SHA<br/>e artefato prod ainda válido"]
  end

  subgraph DPL["deploy-platform.yml"]
    direction TB
    PL["plan<br/>synth da app org ou platform<br/>cdk diff no resumo via mfp-ci-plan<br/>cdk.out cifrado (7 dias)"]
  end

  subgraph RD["_cdk-deploy.yml (reutilizável)"]
    direction TB
    J["job no GitHub Environment do alvo<br/>espera a aprovação quando há revisor"]
    D1["baixa e decifra o cdk.out"]
    D2["assume mfp-ci-deploy da conta alvo"]
    D3["cdk deploy --app cdk.out<br/>sem novo synth"]
    J --> D1 --> D2 --> D3
  end

  PR --> CH
  MERGE --> CH
  CRON --> DR
  MERGE --> SY
  SY -- "Environment dev, sem revisor" --> J
  MANUALPR --> CK
  CK -- "Environment prod, revisor = responsável<br/>mesmo cdk.out de dev" --> J
  MANUALP --> PL
  PL -- "Environment org ou platform,<br/>revisor = responsável" --> J

  D3 --> DEVT[("mfp-dev")]
  D3 --> PRODT[("mfp-prod")]
  D3 --> MGT[("mfp-management")]
  D3 --> SECT[("mfp-security · mfp-shared")]
```

O que garante cada etapa:

| Garantia | Como |
|---|---|
| Nenhuma credencial AWS no GitHub | OIDC com subject exato do repositório; `mfp-ci-plan` só para PR e `main`, `mfp-ci-deploy` só para o Environment da conta |
| O que vai para `prod` é o que rodou em `dev` | `deploy-dev.yml` sintetiza `dev` e `prod` do mesmo SHA; `deploy-prod.yml` só aceita um SHA com `deploy-dev` verde e implanta aquele `cdk.out`, sem rebuild |
| IDs de conta não vazam (repositório público) | `cdk.out` guardado cifrado com `MFP_ARTIFACT_KEY`; IDs mascarados nos logs; o `cdk diff` publicado troca IDs de conta, da organização, do Identity Center e e-mails por marcadores |
| Aprovação humana onde importa | Environments `prod`, `org` e `platform` com revisor obrigatório (o responsável) e só a branch `main`; `dev` sem revisor |
| Um deploy por vez por alvo | `concurrency` por Environment e conta, sem cancelar o que está em curso |
| Dados do usuário fora do alcance da CI | A role de plano nega leituras de dados mesmo com `ReadOnlyAccess`; a de deploy só passa pelas roles do bootstrap |
| Sem esteira até a conta estar pronta | `diff`, `drift` e os deploys só rodam com `MFP_CI_AWS_READY=true`; PR de fork não roda `diff` |

## 4. O que fica fora da esteira hoje

| Item | Situação | Onde está descrito |
|---|---|---|
| `mfp-<env>-edge` (CloudFront + S3) | No código, ligado por `-c edge=true`. Bloqueado enquanto a conta não puder usar CloudFront (verificação de conta na AWS) | [`frontends-s3-cloudfront.md`](frontends-s3-cloudfront.md) |
| `mfp-dev-preview` (Amplify Hosting) | Ponte provisória: mesma landing e `web-app`, com proxy de `/api/*` para a HTTP API. Deploy à mão com `-c preview=true -c version=<sha>`, depois do build web; sai quando o edge subir | [`codigo/infra`](../../../codigo/infra/README.md) |
| `mfp-dev-backoffice-web` (Amplify Hosting) | Ponte provisória do `web-admin-app` em `admin.dev.my-family-pal.com`, com proxy de `/api/*` para a API de gestão. Publicada pelo `deploy-dev`; sai quando o edge servir esse endereço (`DEC-1200`) | [`codigo/infra`](../../../codigo/infra/README.md) |
| Frontends, `api-agente` e o portão G2 | Planejados em `deploy-dev.yml` (`_frontend-deploy.yml`, imagem do agente, fumaça, E2E; o assistente entra com um roteiro de fumaça feito à mão e a leitura dos sinais de telemetria, sem portão automático, conforme o ADR-0053); entram quando as suítes existirem | [`07-devops/ci-cd` §4](../../../07-devops/ci-cd/README.md#4-promoção-dev--prod) |
| Primeiro `cdk import` e bootstrap da gerenciamento | Manuais, com SSO | [`infra-como-codigo` §4.1](../../../07-devops/infra-como-codigo/README.md#41-adoção-da-organização-criada-à-mão-e-ordem-de-deploy) |
| Drift de `prod` | Hoje só `dev`; `prod` entra na matriz com o primeiro deploy | `ci-infra.yml`, job `drift` |
| Apps móveis | Build de loja local, fora do GitHub Actions ([ADR-0036](../02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)) | [`07-devops/ci-cd` §3.4](../../../07-devops/ci-cd/README.md) |
| Pilhas `agent`, `web-admin` e `observability` | Ainda não existem no código | [`codigo/infra`](../../../codigo/infra/README.md) |
