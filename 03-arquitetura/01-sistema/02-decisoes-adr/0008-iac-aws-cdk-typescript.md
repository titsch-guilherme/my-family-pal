---
id: ADR-0008
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 4), 02-requisitos-nao-funcionais/01-sistema/manutenibilidade]
afeta: [codigo/infra, 07-devops, servicos-cqrs, api-agente, landing-page, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0008 — Infraestrutura como código com AWS CDK v2 (TypeScript)

## Contexto
É preciso provisionar a organização AWS, as contas, a borda, a identidade, os dados e os serviços em `dev` e `prod`, adicionando ambientes só com configuração. A infraestrutura é 100% AWS e majoritariamente serverless; os frontends são TypeScript; o time é pequeno e usa agentes de IA para escrever código. Estrutura proposta em [`07-devops/infra-como-codigo`](../../../07-devops/infra-como-codigo/README.md).

## Decisão
Usar **AWS CDK v2 em TypeScript** em `codigo/infra/`, com estado gerenciado pelo CloudFormation, uma app CDK para a organização e uma app parametrizada por ambiente (`envs/<ambiente>.ts`). Validação com testes de asserção, `cdk-nag` e Aspects/Mixins para padrões obrigatórios (tags, retenção de logs, criptografia).

## Alternativas consideradas
| Critério | AWS CDK (TS) | Terraform | OpenTofu | SST v3 |
|---|---|---|---|---|
| Linguagem | TypeScript (mesma dos frontends) | HCL | HCL | TypeScript |
| Estado | CloudFormation (gerenciado pela AWS, rollback automático) | Arquivo em S3 (lock nativo no S3 desde 1.11) | Idem (lock nativo desde 1.10) + criptografia do estado no cliente | Próprio (Pulumi por baixo) |
| Cobertura AWS | Recursos novos via L1 gerados do CloudFormation; L2/L3 de alto nível (Lambda com bundling, CloudFront, Cognito) | Provider AWS amplo e rápido | Mesmo provider | Boa para apps web, menor para organização/segurança |
| Multi-conta / organização | Suporte a Organizations, SSO, StackSets; bootstrap com confiança entre contas | Excelente | Excelente | Limitado |
| Fora da AWS (GitHub, Firebase/Google) | Não | Sim (providers) | Sim | Parcial |
| Licença / governança | Apache 2.0, AWS | BSL 1.1 (IBM/HashiCorp); plano gratuito legado do HCP Terraform encerrado em 31/03/2026 | MPL 2.0, Linux Foundation/CNCF | MIT; **em modo de manutenção** (time focado no OpenCode) |
| Pontos fracos | Velocidade e limites do CloudFormation (500 recursos/stack); referências entre regiões; *drift* | HCL menos expressivo; empacotar Lambdas fora da ferramenta; gerir o estado | Idem Terraform | Risco de abandono |

Motivos da escolha: mesmo idioma dos frontends e (provavelmente) dos serviços; empacotamento de Lambdas integrado; estado e rollback sem infraestrutura própria; bom suporte a serviços novos da AWS (inclui AgentCore); controles de conformidade como código (`cdk-nag`, Mixins GA em mar/2026, Aspects). Terraform/OpenTofu seriam a escolha se houvesse multi-cloud relevante; **SST foi descartado** pelo risco de manutenção. CDKTF foi descontinuado pela HashiCorp em dez/2025.

## Consequências
- Recursos fora da AWS (repositório GitHub, projeto Firebase, cliente OAuth no Google Cloud) **não** ficam no CDK: são documentados e criados manualmente; se crescerem, adotar OpenTofu só para eles (registrar ADR).
- `cdk diff` em todo PR; deploy de prod a partir do mesmo `cdk.out` sintetizado e testado em dev.
- Pilhas pequenas por camada para evitar o limite de recursos e reduzir o raio de explosão; recursos com dados usam `RemovalPolicy.RETAIN` e proteção contra exclusão.
- Bootstrap do CDK em cada conta, na região primária `us-east-1` (que também é a região do edge; ADR-0002).
- Refatorações de nomes de constructs usam `cdk refactor` (ainda em preview) ou são evitadas em recursos com estado.
