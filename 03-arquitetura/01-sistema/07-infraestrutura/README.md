---
id: ARQ-INFRA
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 98-prompt/2026-12-07-001-initial-review.md]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, 07-devops, codigo/infra]
atualizado: 2026-12-13
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# 07-infraestrutura — onde e como o My Family Pal roda

Esta pasta descreve a infraestrutura AWS compartilhada por todos os componentes: contas e isolamento, domínio e roteamento, entrega dos frontends, escolha de compute, escalabilidade e custos. O **como entregar** (pipelines, ambientes, IaC na prática) fica em [`07-devops`](../../../07-devops/README.md); o código de IaC fica em [`codigo/infra`](../../../codigo/infra/README.md).

## Documentos

| Documento | Conteúdo |
|---|---|
| [`contas-e-isolamento.md`](contas-e-isolamento.md) | AWS Organizations, OUs, contas, SCP/RCP, IAM Identity Center, CI via OIDC, rede, segredos, KMS, logs centralizados, região |
| [`dominio-e-roteamento.md`](dominio-e-roteamento.md) | Mapa de hosts e paths por ambiente, CloudFront por path, `admin.`, `auth.`, certificados, Route 53, WAF, `www` → apex, convites e `/.well-known` |
| [`frontends-s3-cloudfront.md`](frontends-s3-cloudfront.md) | Landing, web-app e web-admin-app em S3 + CloudFront: bucket por app, OAC, cache, SPA fallback, invalidação, config em runtime |
| [`escalabilidade-e-custos.md`](escalabilidade-e-custos.md) | Princípios serverless-first, catálogo de serviços por camada, custo ocioso estimado, custos fixos escondidos |
| [`analise-compute-microsservicos.md`](analise-compute-microsservicos.md) | Análise comparativa de compute (serviços CQRS e `api-agente`), matriz ponderada, recomendação, gatilhos de revisão |
| [`iac-e-ci-cd.md`](iac-e-ci-cd.md) | Diagrama arquitetural do IaC e da esteira: apps CDK (`env`, `org`, `platform`), pilhas por conta, roles OIDC de CI e os workflows do GitHub Actions até cada conta |

## ADRs desta área (faixa 0001-0009, todos `aprovado` em 2026-12-07)

| ADR | Decisão proposta |
|---|---|
| [ADR-0001](../02-decisoes-adr/0001-estrategia-multi-conta-aws.md) | Multi-conta com AWS Organizations, guardrails (SCP/RCP), Identity Center, logs centralizados, segredos e KMS por conta |
| [ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md) | Região primária **`us-east-1`** (decisão do responsável, PQ-067): única região, edge e workload juntos |
| [ADR-0003](../02-decisoes-adr/0003-dominio-e-roteamento-por-path.md) | Domínio `my-family-pal.com`, uma distribuição CloudFront por ambiente com roteamento por path, `admin.` e `auth.` separados |
| [ADR-0004](../02-decisoes-adr/0004-frontends-estaticos-s3-cloudfront.md) | Frontends web estáticos em S3 privado + CloudFront (OAC) com config em runtime |
| [ADR-0005](../02-decisoes-adr/0005-serverless-first-e-rede-sem-vpc.md) | Serverless-first, custo ocioso ~zero e sem VPC por padrão |
| [ADR-0006](../02-decisoes-adr/0006-compute-servicos-cqrs-lambda.md) | Compute dos serviços CQRS: AWS Lambda (arm64) + API Gateway HTTP API, função separada para command e query |
| [ADR-0007](../02-decisoes-adr/0007-compute-api-agente.md) | Compute do `api-agente`: Amazon Bedrock AgentCore Runtime (condicionado a PoC), Lambda com response streaming como plano B |
| [ADR-0008](../02-decisoes-adr/0008-iac-aws-cdk-typescript.md) | IaC com AWS CDK v2 em TypeScript |
| [ADR-0009](../02-decisoes-adr/0009-ci-cd-github-actions-oidc.md) | CI/CD com GitHub Actions, OIDC por conta e promoção dev → prod com aprovação manual |

## Visão geral da topologia (prod; dev é idêntico com `dev.` no host)

```mermaid
flowchart LR
  subgraph Clientes
    B[Navegador]
    M[Apps Android / iOS]
  end

  subgraph Edge["Edge global (conta do ambiente, us-east-1)"]
    CF["CloudFront my-family-pal.com<br/>+ WAF"]
    CFA["CloudFront admin.my-family-pal.com<br/>+ WAF"]
    AUTH["Cognito managed login<br/>auth.my-family-pal.com"]
  end

  subgraph Regiao["Conta mfp-prod, região primária us-east-1"]
    S3L[(S3 landing)]
    S3W[(S3 web-app)]
    S3A[(S3 web-admin-app)]
    APIGW["API Gateway HTTP API<br/>/api/*"]
    APIGWA["API Gateway HTTP API<br/>administrativa"]
    AG["api-agente<br/>/agent/*"]
    L["Lambdas CQRS<br/>command / query por serviço"]
    EB["EventBridge + SQS"]
    DDB[(DynamoDB por serviço)]
    COG["Cognito User Pool<br/>(Google federado)"]
    BR["Amazon Bedrock<br/>(provedor adiado, ADR-0024)"]
  end

  B --> CF
  B --> CFA
  M --> CF
  B & M --> AUTH --> COG
  CF -- "/ , /invite/*, /.well-known/*" --> S3L
  CF -- "/app*" --> S3W
  CF -- "/api/*" --> APIGW --> L
  CF -- "/agent/*" --> AG
  AG -- "token do usuário" --> APIGW
  AG --> BR
  CFA -- "/*" --> S3A
  CFA -- "/api/*" --> APIGWA --> L
  L --> DDB
  L --> EB --> L
```

## Resumo das escolhas

| Camada | Escolha proposta | Detalhe |
|---|---|---|
| Orçamento | AWS Budgets por conta: `dev` US$ 20/mês, `prod` US$ 50/mês (PQ-068); custos fixos inevitáveis aceitos (PQ-069); dashboard de custos proposto | [`escalabilidade-e-custos.md`](escalabilidade-e-custos.md) |
| Contas | `mfp-management`, `mfp-security`, `mfp-shared`, `mfp-dev`, `mfp-prod` em OUs `Security`, `Infrastructure`, `Workloads/NonProd`, `Workloads/Prod` | [`contas-e-isolamento.md`](contas-e-isolamento.md) |
| Região | `us-east-1` para tudo (workload, dados, identidade, LLM e edge) | [ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md) |
| DNS | Zona apex na `mfp-shared`; `dev.my-family-pal.com` delegada à `mfp-dev` | [`dominio-e-roteamento.md`](dominio-e-roteamento.md) |
| Edge | CloudFront por ambiente, plano flat-rate Free como ponto de partida, WAF incluído | idem |
| Frontends | S3 privado + OAC, SPA fallback só em `/app*` e no `admin.` | [`frontends-s3-cloudfront.md`](frontends-s3-cloudfront.md) |
| Identidade | Cognito por ambiente com domínio `auth.` (decisão de identidade é do agente arquitetura, faixa ADR-0015..0024) | [`05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md) |
| Compute CQRS | Lambda arm64 + API Gateway HTTP API | [`analise-compute-microsservicos.md`](analise-compute-microsservicos.md) |
| Compute agente | Bedrock AgentCore Runtime (após PoC) ou Lambda com response streaming | idem |
| Eventos e dados | EventBridge + SQS; DynamoDB on-demand; S3 | [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md), [`04-dados`](../04-dados/README.md) |
| Rede | Sem VPC por padrão; VPC só quando um serviço exigir | [`contas-e-isolamento.md`](contas-e-isolamento.md#5-isolamento-de-rede) |
| Observabilidade | CloudWatch, X-Ray/OTel, AppConfig, Firebase no mobile | [`08-observabilidade-e-feature-toggles`](../08-observabilidade-e-feature-toggles/README.md) |
| IaC | AWS CDK v2 (TypeScript) em `codigo/infra/` | [`07-devops/infra-como-codigo`](../../../07-devops/infra-como-codigo/README.md) |

## Perguntas em aberto (consolidadas)

1. ~~**Região primária**~~ — **respondida (PQ-067):** `us-east-1` ([ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)).
2. ~~**Público-alvo geográfico**~~ — **respondida (PQ-001):** EUA primário, Brasil secundário.
3. ~~**Bedrock e residência de dados**~~ — **respondida (PQ-053):** inferência na região primária por enquanto; provedor de LLM adiado (ADR-0024).
4. ~~**Ambiente dev público ou restrito**~~ — **respondida (PQ-073):** por enquanto só contas Google convidadas, com possibilidade de WAF/allowlist de IP; mecanismo em [ADR-0015](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) e [`dominio-e-roteamento.md`](dominio-e-roteamento.md).
5. ~~**Orçamento mensal**~~ — **respondida (PQ-068/PQ-069):** `dev` US$ 20/mês, `prod` US$ 50/mês; custos fixos inevitáveis aceitos ([`escalabilidade-e-custos.md`](escalabilidade-e-custos.md)).
6. **AWS Control Tower**: usar desde o início ou só Organizations + IaC próprio (recomendado para custo)? Ver [ADR-0001](../02-decisoes-adr/0001-estrategia-multi-conta-aws.md).
