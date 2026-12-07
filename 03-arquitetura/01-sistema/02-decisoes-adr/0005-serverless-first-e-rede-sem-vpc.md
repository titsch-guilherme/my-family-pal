---
id: ADR-0005
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 4.1.1 e 4.2), 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade]
afeta: [api-agente, servicos-cqrs, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0005 — Serverless-first, custo ocioso ~zero e sem VPC por padrão

## Contexto
O item 4.2 pede escalabilidade horizontal, serviços gerenciados e custo tendendo a zero sem uso. Os maiores custos fixos de uma conta AWS ociosa vêm de rede e balanceamento (NAT Gateway ~US$ 33/mês por AZ, ALB ~US$ 16/mês, endpoints de interface ~US$ 7/mês por AZ, IPv4 público US$ 3,65/mês) e de bancos com capacidade mínima. Detalhes em [`escalabilidade-e-custos.md`](../07-infraestrutura/escalabilidade-e-custos.md).

## Decisão
1. **Serviços cobrados por uso** são o padrão em todas as camadas: CloudFront, API Gateway HTTP API, Lambda, AgentCore, EventBridge, SQS, DynamoDB on-demand, S3, Cognito, Bedrock on-demand.
2. **Sem VPC por padrão.** Lambdas acessam serviços AWS pelos endpoints públicos com IAM/TLS. VPC só com ADR que justifique; nesse caso subnets privadas, gateway endpoints gratuitos, endpoints de interface só dos serviços usados e NAT só se inevitável.
3. Recursos cobrados por hora (NAT, ALB, EC2, EKS, Aurora com mínimo > 0, Provisioned Concurrency, cache do API Gateway, *provisioned throughput* do Bedrock) **exigem ADR**.
4. Proteções de custo obrigatórias: concorrência reservada, throttling, rate limit no WAF, cotas por usuário no assistente, Budgets e Cost Anomaly Detection por conta.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| Containers (Fargate/EKS) + VPC padrão | Portabilidade; sem cold start | Piso de US$ 100-250/mês por ambiente | Rejeitada para o início |
| VPC em todas as contas "por segurança" | Controle de saída de rede | Não aumenta a segurança de serviços acessados por IAM; custo fixo de NAT/endpoints | Rejeitada |
| Híbrido desde o início | Flexível | Duas plataformas para operar | Adiado; gatilhos em [`analise-compute-microsservicos.md`](../07-infraestrutura/analise-compute-microsservicos.md) |

## Consequências
- Custo ocioso estimado de ~US$ 20-45/mês para toda a organização, dominado por observabilidade/segurança opcionais.
- Limites de serverless (timeouts, payload, cotas de concorrência) entram no desenho dos serviços.
- Dependências externas que exijam IP fixo forçarão NAT (registrar ADR).
- Dados relacionais, se necessários, usam Aurora Serverless v2 com 0 ACU e RDS Data API.
