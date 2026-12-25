---
id: MEM-LOG-2026-12-13-39
iteracao: 39
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree suspicious-pasteur-bf2ade)
pedido: thread "Projeto para criar app de gestão familiar" ([prompt](../../98-prompt/2026-12-13-003-observabilidade.md))
atualizado: 2026-12-13
resumo: "Logs, tracing e observabilidade (ADRs 0010, 0011, 0012, 0014): métricas EMF e consumidor de projeções no `service-kit`, pilhas `observability` e `monitoring` com alarmes, amostragem X-Ray, proteção de dados dos logs em prod e RUM; redação na origem e `last_trace_id` no Android e iOS; 16 decisões delegadas aguardando confirmação"
---

# Iteração 39 — Logs, tracing e observabilidade

## Pedido

Implementar o que os ADRs 0010, 0011, 0012 e 0014 definem para logs, tracing, métricas e privacidade da telemetria, nos serviços, nos apps e no IaC. O responsável ficou ausente e delegou as decisões ([decisões](../../08-governanca/atas-e-decisoes/2026-12-13-implementacao-observabilidade.md)).

## O que foi feito

| Área | Entrega |
|---|---|
| `service-kit` | Métricas EMF com dimensões permitidas; `xray_trace_id` no log; métricas de comando; erro inesperado sem mensagem; `createWorker` e `createEventConsumer` para projetores (span ligado, atraso e falha de projeção) |
| Serviços | Projetores do `servico-identidade-familia` e do template usando o consumidor novo |
| Contrato | `traceId` no problem details (TS, Kotlin, Swift) |
| IaC | Pilhas `observability` (tópico de alarmes, amostragem X-Ray, proteção de dados dos logs em prod, monitores RUM) e `monitoring` (alarmes da API e do Cognito, dashboards visão geral e mensageria e dados); tracing ativo e alarmes nas Lambdas, filas, regras e tabelas; aspecto `ObservabilityGuard` |
| Web | RUM no `web-telemetry` e no sink `rum` do runtime e da landing, carregado sob demanda |
| Android e iOS | `SanitizingTelemetry`, último `trace_id` das respostas e `traceId` dos problemas |

Testes: `service-kit` 35, serviço 133, template 38, infra 29 (synth dev e prod), web (runtime, telemetry, landing, shell, admin) e builds; Android `testDebugUnitTest` e `verifyArchitecture` sem emulador; iOS `swift test`, `verify.sh` e `xcodebuild` do app.

## Pendências deixadas

- Adaptadores Firebase quando os apps forem registrados (PQ-088, PQ-055).
- Synthetics com a borda de prod; dashboards do assistente e de custos (PQ-038); logs dos gatilhos do Cognito.
- Definir `MFP_ALARM_EMAIL_DEV`/`PROD` no `.env` e no `MFP_DOTENV`; deploy em prod aguarda o responsável (DEC-011).
- Registros de validação dos RNF-OBS em `06-qualidade/validacoes/rnf/` quando houver execução em dev.
