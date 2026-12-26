---
id: ARQ-INFRA-CONTAS
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/custos, 98-prompt/2026-12-07-001-initial-review.md (item 4.1.1)]
afeta: [api-agente, servicos-cqrs, landing-page, web-app, web-admin-app, 07-devops, codigo/infra]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Contas AWS e isolamento de ambientes

Como separar `dev` e `prod` (e ambientes futuros) da forma mais segura, sem criar custo fixo. Decisão registrada em [ADR-0001](../02-decisoes-adr/0001-estrategia-multi-conta-aws.md) (multi-conta) e [ADR-0005](../02-decisoes-adr/0005-serverless-first-e-rede-sem-vpc.md) (rede).

**Princípio:** a conta AWS é a fronteira de isolamento mais forte que existe (IAM, cotas, rede, faturamento e raio de explosão). Cada ambiente é uma conta; nada de `dev` e `prod` na mesma conta separados só por prefixo de nome.

## 1. Organização (AWS Organizations)

```
Root (mfp-management: Organizations, billing consolidado, IAM Identity Center)
├── OU Security
│   └── mfp-security        log archive + auditoria (CloudTrail org., GuardDuty, Security Hub, Config agregador)
├── OU Infrastructure
│   └── mfp-shared          zona Route 53 apex, artefatos compartilhados, (eventual) runners de CI
├── OU Workloads
│   ├── OU NonProd
│   │   ├── mfp-dev
│   │   ├── (futuro) mfp-test
│   │   └── (futuro) mfp-perf    performance-test
│   └── OU Prod
│       └── mfp-prod
└── OU Suspended             contas em encerramento (SCP nega tudo)
```

| Conta | Para que serve | O que **não** tem |
|---|---|---|
| `mfp-management` | Organizations, faturamento consolidado, IAM Identity Center, Budgets consolidados, administração de SCP/RCP | Nenhuma carga de trabalho, nenhum dado de usuário. Acesso restrito ao responsável (com MFA) |
| `mfp-security` | Bucket de log archive (CloudTrail organizacional, logs do Config), cópia imutável da trilha do backoffice (`DEC-1212`), administrador delegado de GuardDuty, Security Hub e IAM Access Analyzer | Aplicações. Só escrevem aqui os serviços de log e, por ambiente, a função que copia a trilha |
| `mfp-shared` | Zona `my-family-pal.com` (Route 53), registros DNS de e-mail (SES/DKIM, quando houver), eventuais artefatos compartilhados | Dados de usuário |
| `mfp-dev` | Ambiente `dev` completo (edge, identidade, serviços, dados sintéticos) e a zona delegada `dev.my-family-pal.com` | Dados reais de usuários |
| `mfp-prod` | Ambiente `prod` completo | Acesso humano de escrita no dia a dia (só via pipeline ou break-glass) |

**Adicionar um ambiente** (`test`, `performance-test`): criar a conta na OU `Workloads/NonProd` (via IaC da organização), delegar a subzona DNS, criar o arquivo de configuração do ambiente e rodar o bootstrap. Passo a passo em [`07-devops/ambientes`](../../../07-devops/ambientes/README.md#3-como-adicionar-um-ambiente).

### Control Tower ou não?

| Opção | Prós | Contras |
|---|---|---|
| **AWS Organizations + baseline próprio em IaC** (recomendado no início) | Custo mínimo; só os controles que importam; tudo no mesmo repositório (CDK) | Mais trabalho inicial para escrever SCPs e baseline |
| AWS Control Tower | Landing zone pronta, controles e Account Factory | Liga o AWS Config em todas as contas e regiões governadas (custo recorrente por item de configuração); mais peças para um time de 1 pessoa; customizações exigem ferramentas extras |

Proposta: começar sem Control Tower; reavaliar se o número de contas passar de ~8 ou se surgir exigência de auditoria formal.

## 2. Guardrails: SCPs e RCPs

SCPs limitam o que **as identidades das contas** podem fazer; RCPs limitam **quem pode acessar os recursos** das contas. Desde setembro de 2025 as SCPs aceitam a linguagem IAM completa (condições, `NotResource`, ARNs específicos), o que permite guardrails mais precisos.

| Política | Tipo | Onde | Efeito |
|---|---|---|---|
| `deny-leave-organization` | SCP | Root (todas as OUs) | Nega `organizations:LeaveOrganization` |
| `protect-audit-trail` | SCP | Root | Nega `cloudtrail:StopLogging`, `DeleteTrail`, `UpdateTrail`, `PutEventSelectors`; nega desligar GuardDuty, Security Hub, Config e Access Analyzer, exceto para a role de baseline da organização |
| `region-allowlist` | SCP | Root | Nega ações fora de `us-east-1` (região primária e do edge, ADR-0002), com `NotAction` para serviços globais (IAM, Organizations, CloudFront, Route 53, WAF global, STS, Support, Budgets, Cost Explorer). Exceção (DEC-1004): uma chamada a modelo do Bedrock feita em `us-east-1` por um perfil `us.` pode ser atendida em `us-east-2` e `us-west-2`, com o filtro de conteúdo dela (`bedrock:ApplyGuardrail`); nada mais funciona nessas regiões, e o modelo é negado em qualquer outra. Abrir outra região (ex.: célula futura para o Brasil) exige ADR |
| `deny-iam-users-and-keys` | SCP | Workloads | Nega `iam:CreateUser`, `iam:CreateAccessKey`, `iam:CreateLoginProfile` (acesso humano só por Identity Center; CI só por OIDC) |
| `deny-root-user` | SCP + gestão centralizada de root | Workloads, Infrastructure, Security | Remove credenciais de root das contas-membro (gestão centralizada de acesso root do IAM) e nega ações do root |
| `protect-baseline-roles` | SCP | Root | Nega alterar/apagar as roles de baseline (`mfp-org-*`, `mfp-ci-*`) e o provedor OIDC, exceto pela role de baseline |
| `deny-public-s3` | SCP | Workloads | Nega desligar o S3 Block Public Access da conta e dos buckets |
| `protect-kms-keys` | SCP | Workloads/Prod | Nega `kms:ScheduleKeyDeletion` e `kms:DisableKey` exceto para a role break-glass |
| `deny-all` | SCP | Suspended | Nega tudo |
| `org-only-access` | RCP | Workloads, Security | Nega acesso a S3, KMS, SQS, Secrets Manager e STS por principais de fora da organização (`aws:PrincipalOrgID`), com exceções para principais de serviço AWS (ex.: `cloudfront.amazonaws.com` com `aws:SourceArn` da distribuição da própria conta) |
| `enforce-tls` | RCP | Root | Nega requisições sem TLS (`aws:SecureTransport = false`) a S3 e demais serviços cobertos |

Observações:
- SCPs não se aplicam à conta de gerenciamento; por isso ela não roda nada.
- Toda SCP nova entra primeiro na OU `NonProd`, é observada por alguns dias (CloudTrail e erros de deploy) e só depois sobe para `Prod`.
- As políticas são código (ver [`codigo/infra`](../../../codigo/infra/README.md)) e testadas com o IAM Policy Simulator/Access Analyzer no pipeline.

## 3. Acesso humano: IAM Identity Center

Um único ponto de login (com MFA obrigatório) para todas as contas; nenhum usuário IAM.

| Permission set | `mfp-dev` | `mfp-prod` | `mfp-shared` | `mfp-security` | `mfp-management` |
|---|---|---|---|---|---|
| `ReadOnly` | sim | sim | sim | sim | - |
| `Developer` (power user sem IAM amplo) | sim | - | - | - | - |
| `PlatformAdmin` | sim | só com elevação temporária (aprovação + sessão de 1 h) | sim | - | - |
| `SecurityAudit` | sim | sim | sim | sim | - |
| `BreakGlass` (admin) | - | sim, uso registrado e alarmado | sim | sim | sim |
| `Billing` | - | - | - | - | sim |

- Elevação temporária: solução simples (grupo com atribuição temporária) ou a solução de referência TEAM da AWS; a escolha é operacional ([`07-devops/operacao`](../../../07-devops/operacao/README.md)).
- Qualquer login com `BreakGlass` dispara alarme (EventBridge na `mfp-security` → e-mail).
- Quem tem acesso a cada ambiente está em [`07-devops/ambientes`](../../../07-devops/ambientes/README.md).

## 4. Acesso de máquina: CI via OIDC

- Cada conta de workload (e `mfp-shared`, `mfp-management` para a pilha da organização) tem o provedor OIDC do GitHub (`token.actions.githubusercontent.com`) e duas roles:
  - `mfp-ci-plan`: somente leitura + `cdk diff`/change set; confiança em `repo:<org>/<repo>:pull_request` e branch `main`.
  - `mfp-ci-deploy`: assume as roles de deploy do bootstrap do CDK; confiança só em `repo:<org>/<repo>:environment:<ambiente>` (GitHub Environments). Em `prod`, o Environment exige aprovação manual.
- Nenhuma access key de longa duração no GitHub. Detalhes do pipeline em [`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md) e [ADR-0009](../02-decisoes-adr/0009-ci-cd-github-actions-oidc.md).

## 5. Isolamento de rede

**Regra:** serverless sem VPC sempre que possível. Lambda, API Gateway, DynamoDB, EventBridge, SQS, S3, Cognito, Bedrock e AgentCore são acessados pelos endpoints públicos da AWS **autenticados por IAM (SigV4) e cifrados em TLS**; a segurança vem do IAM por função, não da rede. Isso elimina NAT Gateway, ALB e endpoints de interface, que são os maiores custos fixos de uma conta ociosa ([`escalabilidade-e-custos.md`](escalabilidade-e-custos.md)).

| Situação | Rede | Observação |
|---|---|---|
| Padrão (Lambda + DynamoDB/EventBridge/SQS/S3/Bedrock) | **Sem VPC** | Nada a manter; custo fixo zero |
| Banco relacional (Aurora Serverless v2), se algum serviço precisar | Preferir **RDS Data API** (HTTP + IAM) para a Lambda continuar sem VPC | O cluster fica em VPC com subnets privadas, sem rota para a internet |
| Algo que precise de VPC na Lambda/container (ex.: cache, Fargate) | VPC por conta, 2 AZs, só subnets privadas; **gateway endpoints** de S3 e DynamoDB (gratuitos); endpoints de interface só dos serviços realmente usados | Endpoint de interface ≈ US$ 7,30/mês por AZ; NAT Gateway ≈ US$ 33/mês por AZ + US$ 0,045/GB (us-east-1). Com poucos destinos, endpoints saem mais baratos; com muitos, um único NAT (aceitando risco de AZ em dev) |
| Saída para a internet (APIs de terceiros: base de alimentos, Google; futuros provedores de notificação) | Lambda **sem VPC** tem saída direta, sem NAT | Se o terceiro exigir IP fixo de origem, aí sim NAT (custo fixo; registrar ADR) |

- **Sem peering, Transit Gateway ou VPN** entre `dev` e `prod`. Os blocos CIDR são reservados por conta (`10.<n>.0.0/16`, um `n` por ambiente) só para evitar conflito se algum dia houver interconexão.
- Origens privadas atrás do CloudFront usam OAC (S3, Lambda) e não ficam expostas sem autenticação; ver [`dominio-e-roteamento.md`](dominio-e-roteamento.md#6-proteção-das-origens).

## 6. Segredos e configuração

| Tipo | Onde | Exemplo |
|---|---|---|
| Configuração não secreta | SSM Parameter Store (Standard, gratuito), na conta do ambiente | IDs do User Pool, nomes de tabelas, ARNs |
| Segredo sem rotação automática | SSM `SecureString` (Standard) com chave KMS da conta | Chaves de APIs de terceiros (ex.: base de alimentos). Convites não usam provedor de SMS/WhatsApp/e-mail: são compartilhados pelo share nativo do OS (ADR-0023) |
| Segredo com rotação ou consumido por serviço AWS que exige Secrets Manager | AWS Secrets Manager (US$ 0,40/segredo/mês) | Client secret do Google usado pelo IdP do Cognito, credenciais de banco (se houver) |
| Flags | AWS AppConfig ([ADR-0013](../02-decisoes-adr/0013-feature-toggles.md)) | - |

- Segredos **nunca** são compartilhados entre contas: cada ambiente tem seu próprio cliente OAuth do Google, suas próprias credenciais de provedores e seu próprio projeto Firebase.
- Leitura em Lambda via extensão "Parameters and Secrets" (cache local) para reduzir chamadas e custo.
- Valores de segredo são criados fora do IaC (o IaC cria o recurso vazio e a política; o valor é inserido pelo responsável ou pelo pipeline a partir do GitHub Environment secret). Nada de segredo no repositório (regra 9 do `AGENTS.md`).

## 7. Criptografia (KMS)

- Por padrão, chaves gerenciadas pela AWS (sem custo mensal) para tudo que não é dado sensível.
- **Uma chave KMS gerenciada pelo cliente por conta de workload** (`alias/mfp-<env>-data`, US$ 1/mês) para dados pessoais e de saúde: tabelas DynamoDB com dados de saúde, bucket de arquivos de usuário, segredos. A política da chave restringe uso às roles dos serviços daquele ambiente.
- Na `mfp-security`, uma chave própria para o bucket de log archive.
- Rotação automática anual ligada. Exclusão de chave em prod protegida por SCP.
- Classificação de dados e quais campos são sensíveis: [`04-dados`](../04-dados/README.md) e RNF de privacidade ([`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md)).

## 8. Logs centralizados e auditoria

| Fonte | Destino | Retenção proposta |
|---|---|---|
| CloudTrail organizacional (eventos de gerenciamento de todas as contas) | S3 na `mfp-security` (bucket com versionamento, KMS, bloqueio de exclusão; Object Lock opcional) | 1 ano em S3 com ciclo de vida para classe fria (validar com RNF de privacidade) |
| GuardDuty, IAM Access Analyzer | Administrador delegado na `mfp-security` | Padrão do serviço |
| Security Hub + AWS Config | Agregador na `mfp-security` | Ver custo em [`escalabilidade-e-custos.md`](escalabilidade-e-custos.md); proposta: ligar em `prod` desde o início com gravação **periódica** (diária) do Config, e em `dev` só se o custo for desprezível |
| Logs de aplicação, métricas e traces | Ficam na **conta do ambiente** (CloudWatch) | Definido pelo agente de observabilidade: [`padroes-obrigatorios.md`](../08-observabilidade-e-feature-toggles/padroes-obrigatorios.md) |

- O primeiro trail de eventos de gerenciamento é gratuito; eventos de dados (S3/Lambda) **não** são ligados por padrão (custo por evento).
- Alertas de segurança (root login, `BreakGlass`, mudança de SCP, achados GuardDuty de severidade alta) vão por EventBridge para SNS/e-mail.

## 9. Região

Resumo (decisão e análise completa em [ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)):

**Decisão (PQ-067, 2026-12-07):** `us-east-1` (N. Virginia) é a **única região** de todas as contas de workload: dados, compute, identidade, eventos, LLM e edge (ACM e web ACL do CloudFront, métricas do CloudFront). Mercado primário EUA, Brasil secundário (PQ-001).

| Conta | Região | Observação |
|---|---|---|
| `mfp-management` | `us-east-1` | Organizations, Identity Center, AWS Budgets (um por conta de workload: `dev` US$ 40/mês, `prod` US$ 50/mês — PQ-068), Cost Explorer e Cost Anomaly Detection (globais); acesso das contas-membro ao próprio custo no Cost Explorer habilitado (dashboard de custos: [`alertas-e-slos.md`](../08-observabilidade-e-feature-toggles/alertas-e-slos.md)) |
| `mfp-security` | `us-east-1` | Agregadores de GuardDuty, Security Hub, Config; bucket de logs de auditoria |
| `mfp-shared` | `us-east-1` | Zona Route 53 do apex (global), artefatos compartilhados |
| `mfp-dev` / `mfp-prod` | `us-east-1` | Workload completo do ambiente e edge |

A proposta anterior (`sa-east-1` como primária, `us-east-1` só para o edge) foi substituída; a comparação fica no [ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md). Consequências de conformidade (dados nos EUA, transferência internacional na LGPD para usuários brasileiros, COPPA para dependentes) estão no mesmo ADR e no RNF de privacidade.

## Perguntas em aberto

1. ~~Região primária~~ — respondida (PQ-067): `us-east-1` (ver acima e ADR-0002).
2. Control Tower agora ou depois (recomendação: depois)?
3. Security Hub e Config em `dev`: ligar (custo pequeno, mais cobertura) ou só em `prod`?
4. Algum provedor externo (ex.: base de alimentos; futuros provedores de notificação) exige IP de origem fixo? Se sim, haverá NAT em uma conta.
5. Quem além do responsável terá acesso a `prod` (e com qual permission set)?
