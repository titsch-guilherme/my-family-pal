---
id: ADR-0010
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [servicos-cqrs, api-agente]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0010 — Logging estruturado e tracing distribuído

> Ajustado por [ADR-0033](0033-microsservicos-fastify-hexagonal.md): nos serviços e no `api-agente` (Fastify), o "equivalente" ao Powertools Logger é o **pino** com os mesmos campos obrigatórios; Powertools Metrics e Tracer continuam.

## Contexto
Backend serverless (Lambda, API Gateway, EventBridge, SQS) com custo tendendo a zero sem uso e prioridade a ferramentas nativas AWS. É preciso rastrear uma requisição do cliente ao `api-agente` e aos serviços CQRS, inclusive via eventos assíncronos. Os SDKs e o daemon do AWS X-Ray entraram em modo de manutenção (2026-02-25), com recomendação AWS de migrar para OpenTelemetry. Comparativo em [`../08-observabilidade-e-feature-toggles/README.md`](../08-observabilidade-e-feature-toggles/README.md).

## Decisão
1. **Logging:** CloudWatch Logs com logs JSON (Powertools Logger ou equivalente — pino nos apps Fastify, ADR-0033) e campos obrigatórios (`trace_id`, `request_id`, `service`, `env`, ids pseudonimizados); retenção definida por IaC (ver ADR-0014).
2. **Tracing:** Lambda Active Tracing e API Gateway tracing com **X-Ray como backend**; instrumentação por **OpenTelemetry (ADOT)** ou Powertools Tracer na fase inicial (sem usar o SDK X-Ray diretamente em código novo); contrato entre componentes: **W3C `traceparent`**, propagado também em eventos/mensagens e em toda chamada do `api-agente` às ferramentas CQRS.
3. CloudWatch Application Signals e Transaction Search ficam **adiados** até haver necessidade de SLOs automáticos; Grafana Cloud/Honeycomb via OTLP são planos B.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| X-Ray SDK direto | Simples | Em manutenção; fim de updates em 2027 | Descartada para código novo |
| ADOT/OTel + X-Ray (escolhida) | Padrão aberto, nativo AWS, sem servidor | Cold start/memória maiores | Aceito; mitigar com Powertools Tracer na fase inicial |
| Application Signals desde o início | Mapa de serviços e SLOs prontos | Custo por sinal; excesso para o volume | Adiada |
| Grafana Cloud / Honeycomb / Datadog | Ótima exploração | Saem da conta AWS, custo/seat, lock-in (Datadog) | Plano B / descartadas |
| Sem tracing, só logs | Mínimo custo | Difícil depurar fluxo do agente | Insuficiente para o assistente |

## Consequências
- Mais fácil: correlação logs-traces; troca de backend sem reescrever instrumentação.
- Mais difícil: disciplina de propagar `traceparent` em eventos e no `api-agente`; testes de contrato devem verificar o header.
- Componentes: serviços e `api-agente` adotam o Logger e o contexto de trace; apps e web enviam `traceparent`.
- Revisar quando o suporte OTel nativo do Powertools Tracer estiver disponível.
