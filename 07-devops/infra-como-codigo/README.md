---
id: DEVOPS-IAC
status: aprovado
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md, 03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md, 03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md, 03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/07-infraestrutura, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [codigo/infra, codigo/ambiente-local, 07-devops/ci-cd, 07-devops/ambientes]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Infraestrutura como código

Como a infraestrutura descrita em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md) é provisionada. Ferramenta: **AWS CDK v2 em TypeScript** ([ADR-0008](../../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md); confirmada pelo responsável, PQ-106). Região única: **`us-east-1`** ([ADR-0002](../../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md), PQ-067). Orçamentos: **`dev` US$ 40/mês, `prod` US$ 50/mês** (PQ-068, RNF-CUSTOS-009). Código em [`codigo/infra`](../../codigo/infra/README.md).

## 1. Princípios

1. **Ambiente é parâmetro.** Nenhum `if (env === 'prod')` espalhado: o que muda entre ambientes está em `envs/<ambiente>.ts`; o código lê a configuração.
2. **Tudo que é AWS está no código.** Mudanças manuais no console de `prod` são proibidas (exceto break-glass, registradas e depois refletidas no código).
3. **Pilhas pequenas, separadas por camada e por ciclo de vida**: recursos com estado (tabelas, buckets, User Pools, chaves) em pilhas separadas das sem estado (funções, rotas), com `RemovalPolicy.RETAIN` e proteção contra exclusão em `prod`.
4. **Padrões obrigatórios aplicados por Aspects/Mixins**, não por disciplina: tags, retenção de logs, criptografia, bloqueio de acesso público.
5. **Sintetiza uma vez, implanta o mesmo `cdk.out`** em `dev` e depois em `prod`.

## 2. Estrutura de `codigo/infra/`

```
codigo/infra/
├── README.md
├── package.json  tsconfig.json  cdk.json
├── bin/
│   ├── org.ts                  app da organização (conta mfp-management)
│   └── env.ts                  app de um ambiente: lê envs/<ambiente>.ts (-c env=dev)
├── envs/
│   ├── _schema.ts              tipo EnvConfig + validação
│   ├── org.ts                  contas, OUs, e-mails, permission sets, regiões permitidas
│   ├── dev.ts
│   └── prod.ts                 (test.ts, performance-test.ts quando existirem)
├── lib/
│   ├── org/                    OUs, contas, SCP (inclui region-allowlist: só us-east-1, com a exceção do modelo, DEC-1004), RCP, tag policy, Identity Center,
│   │                           administradores delegados, AWS Budgets por conta e Cost Anomaly Detection (na mfp-management)
│   ├── baseline/               StackSet aplicado a toda conta nova: provedor OIDC, roles mfp-ci-*, bootstrap CDK, S3 Block Public Access
│   ├── security/               bucket de log archive, CloudTrail organizacional, GuardDuty, Security Hub, Config
│   ├── shared/                 zona apex, delegações NS, CAA, role mfp-dns-prod-writer
│   ├── edge/                   certificados e web ACLs (us-east-1), distribuições CloudFront, CloudFront Functions, registros DNS
│   ├── identity/               Cognito (pools, Google IdP, app clients, gatilhos pre-token e pre sign-up com allowlist), domínios auth.
│   ├── data/                   chave KMS do ambiente, bucket de arquivos de usuário
│   ├── messaging/              barramento EventBridge do ambiente, arquivamento/replay
│   ├── api/                    API Gateway HTTP API pública e administrativa, autorizadores, logs de acesso
│   ├── services/               uma pasta por serviço CQRS: <servico>-data (tabelas) e <servico> (funções, rotas, assinaturas)
│   ├── agent/                  api-agente (AgentCore Runtime ou Lambda + REST API streaming)
│   ├── web/                    buckets dos frontends e config.json por ambiente
│   ├── observability/          dashboards (inclui "Custos"), alarmes, Synthetics (conteúdo definido em 08-observabilidade-e-feature-toggles)
│   └── constructs/             CqrsServiceFunction, StaticSite, MfpTable, MfpQueue... (padrões reutilizáveis)
├── aspects/                    tags obrigatórias, retenção de logs, regras cdk-nag próprias
└── test/                       testes de asserção e snapshot por pilha
```

O código das funções fica em `codigo/servicos/...` e `codigo/apps/...`; as pilhas apenas apontam para os pontos de entrada (ex.: `codigo/servicos/servicos-cqrs/<servico>/command-side`).

## 3. Configuração por ambiente (`envs/<ambiente>.ts`)

```ts
// Exemplo ilustrativo; o schema real fica em envs/_schema.ts
export const dev: EnvConfig = {
  name: 'dev',
  account: process.env.MFP_AWS_ACCOUNT_DEV!,   // fora do repositório (.env / GitHub Environment)
  region: 'us-east-1',            // ADR-0002 / PQ-067: região única, também a do edge
  domain: { apex: 'my-family-pal.com', envDomain: 'dev.my-family-pal.com', zone: 'delegated' },
  cloudfront: { pricingPlan: 'free' },
  auth: { restrictToAllowlist: true, allowlistParameter: '/mfp/dev/auth/allowed-emails' },  // PQ-073, ADR-0015
  waf: { apiRateLimitPer5Min: 1000, agentRateLimitPer5Min: 100, adminAllowlist: [], ipAllowlist: [] },  // ipAllowlist opcional (PQ-073)
  data: { retainOnDelete: false, pointInTimeRecovery: false, deletionProtection: false },
  observability: { logRetentionDays: 14, synthetics: false, securityHub: false },  // RNF-CUSTOS-007
  agent: { runtime: 'agentcore', reservedConcurrency: 5 },
  web: { noindex: true },
  budget: { monthlyUsd: 20, alertsPercentActual: [50, 80, 100], alertsPercentForecast: [100] },  // PQ-068, RNF-CUSTOS-003/009
};
```

- `prod.ts` difere em `domain.envDomain = 'my-family-pal.com'`, `zone: 'apex-cross-account'`, `auth.restrictToAllowlist: false`, retenção (30 dias), PITR, proteção contra exclusão, Synthetics, Security Hub, `noindex: false` e `budget.monthlyUsd: 50`.
- O valor de `budget` de cada ambiente é lido pela app `org`, que cria o AWS Budget da conta na `mfp-management` (uma fonte só para o valor).
- O schema rejeita qualquer `region` diferente de `us-east-1` (abrir outra região exige ADR).
- IDs de conta não são segredos, mas o repositório é público: ficam fora dele, no `.env` local (modelo em [`.env.example`](../../.env.example)) e nas variáveis dos GitHub Environments no CI; `envs/<ambiente>.ts` lê o ID dessas variáveis em vez de tê-lo escrito. Segredos nunca (ver [`contas-e-isolamento.md`](../../03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md#6-segredos-e-configuração)).
- O schema valida a configuração na síntese (ex.: `prod` não pode ter `retainOnDelete: false`).

## 4. Estado e bootstrap

- **Estado**: cada pilha é uma stack do CloudFormation na conta/região de destino; não há arquivo de estado para proteger.
- **Bootstrap do CDK**: em toda conta de workload, em `us-east-1` (região única), aplicado pelo StackSet de baseline (template do `cdk bootstrap` com confiança nas roles de CI daquela conta).
- **Primeira vez (manual, uma única vez)**:
  1. Criar a conta `mfp-management` (root com MFA, alerta de faturamento), habilitar Organizations e IAM Identity Center; criar o usuário administrador no Identity Center.
  2. Com credenciais SSO locais: `cdk bootstrap` na `mfp-management` e `cdk deploy` da app `org` (cria OUs, contas, SCP/RCP em modo NonProd primeiro, administradores delegados e o StackSet de baseline).
  3. Implantar `security` e `shared`; apontar os servidores de nome do registrador do domínio (GoDaddy) para a zona Route 53 criada, com `gddy domain nameserver set` ([`dominio-e-dns`](../dominio-e-dns/README.md)).
  4. Criar no GitHub os Environments `dev` e `prod` (revisores obrigatórios em `prod`).
  5. Criar fora do CDK, por ambiente: cliente OAuth do Google, projeto Firebase, segredos (valores) nos recursos vazios criados pelo CDK e, em `dev`, a lista de e-mails convidados no parâmetro `/mfp/dev/auth/allowed-emails` (dado pessoal, nunca no repositório).
  6. A partir daqui, o pipeline implanta os ambientes ([`07-devops/ci-cd`](../ci-cd/README.md)).

### 4.1 Adoção da organização criada à mão e ordem de deploy

A organização, as contas, os permission sets e os Budgets foram criados pelo console em 2026-12-12 ([`ambientes`](../ambientes/README.md) §1.1). A app `org` ([`codigo/infra`](../../codigo/infra/README.md)) **importa** esses recursos (`cdk import`) em vez de recriá-los, e todos ficam retidos: apagar uma pilha nunca fecha conta nem remove OU. Cada passo que escreve na AWS pede o ok do responsável; os passos 1 a 4 exigem credencial de administrador na conta de gerenciamento (hoje só o root; a partir do passo 2, o permission set `BreakGlass`).

| # | Passo | Comando (em `codigo/infra`) |
|---|---|---|
| 0 | Completar o `.env` (OUs, raiz, Identity Center, e-mails) | `node scripts/org-import-mapping.ts --profile <admin> --env` (só leitura) |
| 1 | Bootstrap do CDK na conta de gerenciamento (as demais vêm pelo StackSet) | `npx cdk bootstrap -a "node bin/org.ts" aws://<gerenciamento>/us-east-1 --profile <admin>` (o `-a` evita sintetizar a app `env`, que exige os bundles dos serviços) |
| 2 | Importar OUs e contas, Identity Center e Billing; depois um deploy dessas três pilhas cria `Developer`, `BreakGlass` e as atribuições novas | `node scripts/org-import-mapping.ts --profile <admin> --out <pasta fora do repositório>` e os três `npx cdk import ...` que ele imprime; `npx cdk diff` e `npx cdk deploy -a "node bin/org.ts" mfp-org-structure mfp-org-identity mfp-org-billing` |
| 3 | Serviços da organização: tipos de política, acesso confiável, administradora delegada (`mfp-security`), gestão centralizada de root, StackSets | `npx cdk deploy -a "node bin/org.ts" mfp-org-services` |
| 4 | Baseline das contas-membro: bootstrap do CDK (security, shared, prod) e OIDC + `mfp-ci-plan`/`mfp-ci-deploy` em todas | `npx cdk deploy -a "node bin/org.ts" mfp-org-baseline` |
| 5 | GitHub: Environments `dev`, `prod`, `org` e `platform` (revisor obrigatório nos três últimos), segredos `MFP_DOTENV` (conteúdo do `.env`) e `MFP_ARTIFACT_KEY` (senha aleatória), variável `MFP_CI_AWS_READY=true` | Configurações do repositório ([`ci-cd`](../ci-cd/README.md) §5.1) |
| 6 | Log archive, GuardDuty, Access Analyzer e alarmes na `mfp-security` (antes da trilha) | `deploy-platform.yml` com `target: security` |
| 7 | OIDC e CI da conta de gerenciamento, trilha organizacional e alarmes | `npx cdk deploy -a "node bin/org.ts" mfp-org-management` (depois, `deploy-platform.yml` com `target: org`) |
| 8 | Zona apex na `mfp-shared` com a delegação de `dev` | `deploy-platform.yml` com `target: shared`. A troca dos servidores de nome no GoDaddy é outro passo, com `--dry-run` e ok ([`dominio-e-dns`](../dominio-e-dns/README.md)) |
| 8.1 | Bucket das cargas grandes na `mfp-shared` (`mfp-shared-loads`, ADR-0074), antes da primeira execução do `publicar-carga.yml` | `deploy-platform.yml` com `target: shared` |
| 9 | Guardrails: criar sem anexar, depois `nonprod`, observar alguns dias, depois `all` | `mfp-org-guardrails` com `guardrails.stage` em `envs/org.ts` (`detached` → `nonprod` → `all`), cada estágio num PR com ok |
| 10 | Tags de alocação de custo (`env`, `component`, `layer`), quando já houver custo com elas | `aws ce update-cost-allocation-tags-status --profile mfp-management ...` |

Lições da adoção em 2026-12-12: a função inline do baseline não pode usar o módulo `cfnresponse` (ele não existe quando o StackSet cria a função; a resposta ao CloudFormation é feita com `urllib`). Se o StackSet `mfp-cdk-bootstrap` for apagado, os buckets `cdk-hnb659fds-assets-*` ficam retidos nas contas e impedem um novo bootstrap; apague-os (vazios) antes de reimplantar. O root, via `aws login`, não assume roles: o CDK avisa e segue com a credencial do root na conta de gerenciamento.

Fora do código, de propósito: a elevação temporária para `PlatformAdmin` em `prod` (TEAM da AWS ou atribuição temporária, a decidir em [`operacao`](../operacao/README.md)) e Security Hub e AWS Config, que entram com o primeiro workload de `prod` (ADR-0001 §7).

## 5. Ordem de deploy e dependências

Para um ambiente (cada linha é uma ou mais pilhas `mfp-<env>-<camada>`):

| # | Pilha | Região (`us-east-1` em todas) | Depende de |
|---|---|---|---|
| 1 | `dns` (zona delegada ou registros no apex via role cruzada) | global | baseline, `shared` |
| 2 | `edge-global` (certificados ACM, web ACLs) | us-east-1 | 1 (validação DNS) |
| 3 | `data`, `messaging` | us-east-1 | - |
| 4 | `identity` (pools, IdP Google, app clients; **sem** domínio próprio) | us-east-1 | 3 (chave KMS) |
| 5 | `api` (HTTP APIs e autorizadores) | us-east-1 | 4 |
| 6 | `svc-<servico>-data` e `svc-<servico>` | us-east-1 | 3, 5 |
| 7 | `agent` | us-east-1 | 4, 5 |
| 8 | `web` (buckets e `config.json`) | us-east-1 | 4 |
| 9 | `edge` (distribuições, funções, registros ALIAS) | us-east-1 | 2, 5, 7, 8 |
| 10 | `identity-domain` (domínios `auth.D` e `auth.admin.D`) | us-east-1 | 9 (exige registro A do domínio pai) |
| 11 | `observability` (tópico de alarmes, regra de amostragem X-Ray, política de proteção de dados dos logs, monitores RUM) | us-east-1 | - (implantada logo depois de `messaging`; as pilhas de serviço recebem o tópico) |
| 12 | `monitoring` (alarmes da API e dos gatilhos do Cognito, dashboards) | us-east-1 | 5, 6 |

A pilha de observabilidade não depende de nenhuma outra para evitar ciclo (a `api` depende dos serviços, que dependem do tópico de alarmes); a `monitoring` lê o id da API em `/mfp/<env>/api/id`. Em `prod`, o e-mail que assina o tópico vem de `MFP_ALARM_EMAIL_PROD` no `.env` (e no segredo `MFP_DOTENV` do CI), e o `synth` recusa o valor vazio. Em `dev` o tópico não tem assinatura: os alarmes se leem no console (`DIV-2453`). O aspecto `ObservabilityGuard` falha o `synth` se uma Lambda nascer sem tracing ativo ou sem log group próprio, ou se um log group nascer sem retenção.

Com a região única (`us-east-1`), certificado, web ACL, distribuição e origens ficam na mesma região; a separação entre `edge-global` e `edge` continua por ciclo de vida. Referências entre pilhas usam parâmetros SSM exportados por pilha, não `Fn::ImportValue` direto, para não travar atualizações.

## 6. Convenções de nomes e tags

| Item | Padrão | Exemplo |
|---|---|---|
| Conta | `mfp-<função>` | `mfp-prod` |
| Pilha | `mfp-<env>-<camada>[-<nome>]` | `mfp-prod-svc-alimentacao-data` |
| Função Lambda | `mfp-<env>-<servico>-<command\|query\|projector\|...>` | `mfp-dev-saude-query` |
| Tabela DynamoDB | `mfp-<env>-<servico>-<propósito>` | `mfp-prod-alimentacao-receitas` |
| Bucket S3 | `mfp-<env>-<propósito>-<id da conta>` (unicidade global) | `mfp-dev-web-app-site-123456789012` |
| Parâmetro SSM | `/mfp/<env>/<componente>/<chave>` | `/mfp/prod/identity/user-pool-id` |
| Segredo | `mfp/<env>/<componente>/<nome>` | `mfp/dev/identity/google-client-secret` |
| Role de CI | `mfp-ci-plan`, `mfp-ci-deploy` | - |

Demais nomes físicos: deixar o CDK gerar (permite substituição sem conflito).

**Tags obrigatórias** (Aspect na raiz da app + *tag policy* da organização):

| Tag | Valores |
|---|---|
| `project` | `my-family-pal` |
| `env` | `prod`, `dev`, `test`, `performance-test`, `shared`, `security`, `management` |
| `component` | `landing-page`, `web-app`, `web-admin-app`, `api-agente`, `servico-<nome>`, `platform` |
| `layer` | `edge`, `identity`, `data`, `messaging`, `api`, `service`, `agent`, `web`, `observability`, `baseline` |
| `data-classification` | `public`, `internal`, `personal`, `sensitive-health` |
| `managed-by` | `cdk` |
| `repo` | `myfamilypal` |

`env`, `component` e `layer` são ativadas como *cost allocation tags* na conta de gerenciamento.

## 7. Qualidade do código de infraestrutura

- **Testes**: asserções (`aws-cdk-lib/assertions`) para regras críticas (ex.: bucket nunca público, tabela de saúde com chave do cliente, log group com retenção) e snapshot por pilha.
- **cdk-nag** (pacote AwsSolutions + regras próprias) quebra o build em violações não justificadas; supressões exigem motivo no código.
- **`cdk diff`** em todo PR contra `dev` e `prod` (role `mfp-ci-plan`), publicado como comentário pelo `ci-infra.yml` ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)).
- **Ambiente local**: as definições de tabela e de assinatura de eventos usadas pelas pilhas de serviço são as mesmas lidas pelo bootstrap do [ambiente local](../../codigo/ambiente-local/README.md) ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) §5), para os dois não divergirem.
- **Drift**: conferência semanal, hoje só nas pilhas de `dev`. Falha com diferença real e passa pelo que a AWS só escreve de outro jeito (`DEC-2463`; `codigo/infra/scripts/drift.ts`).
- Versões do CDK fixadas; atualização mensal em PR próprio.

## 8. Promoção dev → prod

1. Merge em `main` → `deploy-dev.yml` faz `cdk synth` uma vez (todas as pilhas de `dev` e `prod`) → artefato `cdk.out` guardado por SHA.
2. Deploy em `dev` com `mfp-ci-deploy` da `mfp-dev` (`_cdk-deploy.yml`) → testes de fumaça/E2E (G2).
3. `deploy-prod.yml`: aprovação manual no Environment `prod` mostrando o change set de cada pilha.
4. Deploy em `prod` a partir do **mesmo** `cdk.out`.

Detalhes do pipeline em [`07-devops/ci-cd`](../ci-cd/README.md).

## 9. Fora do CDK (documentado, manual)

| Recurso | Onde fica | Por quê |
|---|---|---|
| Registro do domínio `my-family-pal.com` | GoDaddy ([`dominio-e-dns`](../dominio-e-dns/README.md)) | Só os servidores de nome apontam para o Route 53 (pergunta: transferir o registro para o Route 53?) |
| Cliente OAuth do Google (por ambiente) | Google Cloud Console | Fora da AWS |
| Projetos Firebase (por ambiente) | Firebase | Fora da AWS ([ADR-0012](../../03-arquitetura/01-sistema/02-decisoes-adr/0012-monitoramento-mobile-e-web.md)) |
| GitHub (Environments, proteção de branch) | GitHub | Fora da AWS |
| Contas nas lojas (Play Console, App Store Connect) | Lojas | Fora da AWS |
| Valor da allowlist de e-mails de `dev` | Parâmetro SSM `/mfp/dev/auth/allowed-emails` (criado vazio pelo CDK) | Dado pessoal; muda sem deploy (PQ-073) |
| Chaves de assinatura e envio às lojas | Máquina do desenvolvedor (keystore, Keychain) | Build de loja local ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)) |

Se esses recursos crescerem, avaliar OpenTofu só para eles (novo ADR).

## Perguntas em aberto

1. E-mails raiz das contas AWS (um alias por conta) e quem os recebe.
2. Transferir o registro do domínio para o Route 53 Domains?
3. ~~Valores iniciais de orçamento por ambiente.~~ Respondida (PQ-068): `dev` US$ 40/mês, `prod` US$ 50/mês.
