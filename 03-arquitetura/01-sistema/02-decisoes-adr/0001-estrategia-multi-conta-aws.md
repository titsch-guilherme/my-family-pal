---
id: ADR-0001
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 4.1.1), 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [api-agente, servicos-cqrs, landing-page, web-app, web-admin-app, 07-devops, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0001 — Estratégia multi-conta AWS e isolamento de ambientes

## Contexto
O responsável pediu ambientes `prod` e `dev` (com possibilidade de `test` e `performance-test`) isolados da forma mais segura possível, inclusive em contas AWS diferentes, com isolamento de rede. O sistema guarda dados pessoais e de saúde de famílias (inclusive de menores). O time é pequeno, então o modelo precisa ser simples de operar e barato quando ocioso. Detalhes em [`contas-e-isolamento.md`](../07-infraestrutura/contas-e-isolamento.md).

## Decisão
1. **AWS Organizations** com contas `mfp-management`, `mfp-security`, `mfp-shared`, `mfp-dev`, `mfp-prod`, nas OUs `Security`, `Infrastructure`, `Workloads/NonProd`, `Workloads/Prod` (+ `Suspended`). **Um ambiente = uma conta**; novos ambientes entram em `Workloads/*`.
2. **Guardrails** por SCP (não sair da organização, proteger CloudTrail/GuardDuty/Config, regiões permitidas, sem usuários IAM nem access keys, root bloqueado, S3 nunca público, chaves KMS de prod protegidas) e por RCP (acesso só por principais da organização, TLS obrigatório).
3. **Acesso humano só via IAM Identity Center** com MFA e permission sets; em `prod`, somente leitura no dia a dia e elevação temporária/break-glass auditados.
4. **CI só via OIDC** (GitHub Actions) com roles de plan e deploy por conta ([ADR-0009](0009-ci-cd-github-actions-oidc.md)).
5. **Sem VPC por padrão**; quando necessária, VPC por conta, sem peering entre ambientes ([ADR-0005](0005-serverless-first-e-rede-sem-vpc.md)).
6. **Segredos e chaves por conta**: SSM Parameter Store/Secrets Manager e uma chave KMS gerenciada pelo cliente por conta de workload para dados sensíveis; nenhum segredo compartilhado entre ambientes.
7. **Auditoria centralizada** na `mfp-security`: CloudTrail organizacional, GuardDuty, Access Analyzer; Security Hub e Config pelo menos em `prod`. Logs de aplicação ficam na conta do ambiente ([ADR-0010](0010-logging-e-tracing.md)).
8. **Sem AWS Control Tower** no início; baseline próprio em IaC ([ADR-0008](0008-iac-aws-cdk-typescript.md)).

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| Uma conta com prefixos por ambiente | Simples, barato | Raio de explosão total; IAM complexo; cotas compartilhadas; impossível provar isolamento de dados de saúde | Rejeitada |
| Duas contas (dev, prod) sem organização de suporte | Menos contas | Logs de auditoria na mesma conta auditada; DNS e billing misturados; sem SCP | Rejeitada |
| Organizations + Control Tower | Landing zone pronta, Account Factory | AWS Config em todas as contas/regiões governadas (custo recorrente); mais peças para operar | Adiada; reavaliar com > 8 contas ou auditoria formal |
| **Organizations + baseline próprio (escolhida)** | Isolamento forte, custo ~0, tudo em código | Escrever SCP/RCP e baseline | Escolhida |

## Consequências
- Mais fácil: provar isolamento (LGPD), limitar danos de credencial vazada, ver custo por ambiente, criar ambientes novos só com configuração.
- Mais difícil: deploy cruzando contas (DNS apex na `mfp-shared`, logs na `mfp-security`) exige roles entre contas; mais contas para manter atualizadas.
- Componentes: nenhum componente acessa recursos de outro ambiente; apps e frontends apontam para o host do seu ambiente.
- Custo fixo adicional da estrutura: ~US$ 1-6/mês (ver [`escalabilidade-e-custos.md`](../07-infraestrutura/escalabilidade-e-custos.md)).
- Perguntas em aberto: Security Hub/Config em `dev`; quem além do responsável acessa `prod`.
