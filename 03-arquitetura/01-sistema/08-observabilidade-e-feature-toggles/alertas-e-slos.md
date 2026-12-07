---
id: ARQ-OBS-ALERTAS
status: proposto
deriva_de: [ARQ-OBS, 02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [servicos-cqrs, api-agente, app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# Alertas iniciais e SLOs sugeridos

**Sugestões.** As metas formais ficam no RNF [`02-requisitos-nao-funcionais/01-sistema/observabilidade`](../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md) (e nos RNF de disponibilidade e desempenho). Se houver divergência, o RNF prevalece. Decisão em [ADR-0011](../02-decisoes-adr/0011-metricas-alertas-e-dashboards.md). Voltar ao [`README.md`](README.md).

## 1. SLOs sugeridos (janela de 30 dias)

Valores alinhados aos RNF em 2026-12-07 (o RNF prevalece; o ID está entre parênteses).

| SLI | SLO sugerido | Medição |
|---|---|---|
| Disponibilidade da API (`/api`): respostas não-5xx / total | 99,5% (RNF-DISP-001) | Métricas do API Gateway (5xx) |
| Latência de queries p95 | ≤ 300 ms (RNF-DESEMP-001) | Métrica `Latency`/`IntegrationLatency` por rota |
| Latência de commands p95 | ≤ 500 ms (RNF-DESEMP-002) | idem |
| Assistente: primeiro token p95 | ≤ 2,5 s (RNF-DESEMP-004) | `AssistantFirstTokenMs` |
| Assistente: turnos sem erro de plataforma | 99% (RNF-DISP-002) | `AssistantTurn` com `outcome=error` |
| Lag de projeção CQRS p95 | ≤ 2 s; p99 ≤ 10 s (RNF-CQRS-CONS-001) | `ProjectionLagSeconds` |
| Crash-free users (mobile) | ≥ 99,5% (RNF-ANDROID-OBS-001, RNF-IOS-OBS-001) | Crashlytics |
| Web Vitals bons (LCP < 2,5 s, INP < 200 ms) em 75% das sessões | p75 | CloudWatch RUM |
| Disponibilidade de `/` e `/app` (sintético) | ≥ 99,5% (RNF-DISP-001); `/agent/health` ≥ 99,0% (RNF-DISP-002) | Synthetics (prod). Metas mais altas só por mudança no RNF. Se o `api-agente` rodar no AgentCore com autorizador JWT na entrada (ADR-0007), o canário de `/agent/health` precisa de um token de teste ou de um health check fora do runtime |

Com baixo volume, o orçamento de erro é estatisticamente instável: usar os SLOs como referência de tendência e alertar por **janelas** (ex.: 5xx > 5% por 10 min), não por burn rate, até o volume justificar.

## 2. Alertas iniciais (CloudWatch Alarms -> SNS -> e-mail/Chatbot)

| Severidade | Alerta | Condição inicial |
|---|---|---|
| Crítico | API 5xx elevado | 5xx > 5% por 10 min (mín. 20 requisições) |
| Crítico | Synthetics falhando | 2 execuções consecutivas falhas em landing, `/app`, `/api/health` ou `/agent/health` |
| Crítico | DLQ com mensagens | `ApproximateNumberOfMessagesVisible` > 0 por 5 min em qualquer DLQ |
| Crítico | DynamoDB throttling / erros de sistema | `ThrottledRequests` ou `SystemErrors` > 0 por 5 min |
| Crítico | Orçamento | Budget real > 80% e previsão > 100% (por conta); Cost Anomaly Detection |
| Alto | Lambda erros | `Errors` > 2% das invocações por 10 min por função |
| Alto | Lambda throttles | `Throttles` > 0 por 5 min |
| Alto | Idade de mensagem SQS | `ApproximateAgeOfOldestMessage` > 5 min (consumidores de projeção) |
| Alto | EventBridge | `FailedInvocations` > 0 por 5 min |
| Alto | Assistente: falha de ferramenta | `ToolCall outcome=error` > 10% por 15 min |
| Alto | Assistente: custo LLM | `LlmEstimatedCostUsd` diário > limite configurado (e `AWS/Bedrock` throttling) |
| Médio | Latência | p95 de queries > 1 s por 15 min; assistente primeiro token p95 > 6 s |
| Médio | Cognito/Auth | Pico de falhas de login ou falha de Lambda de trigger (pre-token generation) |
| Médio | WAF | Bloqueios > limite sugerido (ex.: 500/5 min) - sinal de ataque |
| Médio | Volume de logs | `IncomingBytes` > 3x a média da semana |
| Informativo | Mobile | Crashlytics: alerta de regressão/novos crashes (e-mail do Firebase); crash-free < 99% |
| Informativo | Flags | Flag `release` vencida (CI/backlog) |

Ação padrão: cada alarme tem runbook em `04-componentes/<componente>/docs/runbook` e liga ao dashboard do ambiente. Alarmes de dev: apenas e-mail, severidade máxima "alto".

## 3. Dashboards iniciais (3 gratuitos por conta)

1. **Visão geral do ambiente**: disponibilidade e latência da API, 5xx, Synthetics, custo do dia, erros por função.
2. **Assistente**: tokens, custo estimado, latência, ferramentas (sucesso/erro/negadas), confirmações, guardrails.
3. **Mensageria e dados**: DLQs, idade de fila, EventBridge, DynamoDB, lag de projeção.

Mobile e web usam os consoles Firebase e CloudWatch RUM respectivamente.
