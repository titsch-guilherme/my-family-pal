---
id: ADR-0019
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/custos, ADR-0018]
afeta: [servicos-cqrs, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0019 — Eventos com EventBridge + SQS e outbox via DynamoDB Streams e EventBridge Pipes

## Contexto

- Projeções de leitura e reações entre serviços dependem de eventos de domínio confiáveis.
- Gravar no banco e publicar o evento em duas operações separadas perde eventos em falhas (problema de dupla escrita).
- Preferência por serverless, scale-to-zero e serviços gerenciados.

## Decisão

1. **Um barramento customizado do Amazon EventBridge por ambiente** (`mfp-<env>-bus`), com arquivo (Archive) para replay.
2. **Outbox transacional**: o command grava estado e evento na mesma `TransactWriteItems` do DynamoDB; **DynamoDB Streams → EventBridge Pipes** (filtrando itens de evento) publica no barramento.
3. **Uma fila SQS por consumidor** (projeção ou reação) assinada por regra do EventBridge, com **DLQ** e alarme; consumidores Lambda idempotentes.
4. Entrega at-least-once, sem ordem global; ordem por agregado verificada por `aggregateVersion`.
5. Comunicação entre serviços só por eventos; chamada síncrona entre serviços exige ADR.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| Publicar no EventBridge direto do handler | Simples | Dupla escrita: evento perdido ou fantasma em falha parcial |
| SNS + SQS (fan-out) | Barato, maduro | Filtragem e roteamento menos ricos; sem archive/replay nativo |
| Amazon Kinesis Data Streams | Ordem por partição, alto volume | Custo por shard-hora (não zera sem uso) |
| Amazon MSK (Kafka) | Ecossistema rico | Custo fixo alto, operação; incompatível com scale-to-zero |
| Event sourcing com o stream como fonte | Histórico completo | Complexidade de modelagem e de evolução de esquema (ver ADR-0020) |
| Consumidor Lambda direto na regra do EventBridge (sem SQS) | Menos peças | Retentativa e backpressure mais limitados; DLQ por consumidor fica menos explícita |

## Consequências

- (+) Sem perda de eventos por dupla escrita; custo por uso; replay para reconstruir projeções.
- (+) Isolamento de falhas por consumidor (fila própria e DLQ).
- (−) Latência adicional de Streams + Pipes (centenas de ms); consistência eventual (meta a definir em RNF).
- (−) Mais recursos por serviço na IaC (stream, pipe, regras, filas, DLQs, alarmes) — padronizar em construto reutilizável em `codigo/infra/`.
