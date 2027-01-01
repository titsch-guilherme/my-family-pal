---
id: ARQ-OBS-ALERTAS
status: aprovado
deriva_de: [ARQ-OBS, 02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [servicos-cqrs, api-agente, app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-30
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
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

**Proposta do [ADR-0073](../02-decisoes-adr/0073-alarmes-agregados-por-conta.md) (aprovado em 2026-12-14):** cada métrica de alarme custa US$ 0,10 por mês, e os alarmes por recurso somavam 451 métricas em `dev` e `prod`, cerca de US$ 44 por mês. Lambda (erros e throttles) e EventBridge passam a ter um alarme por conta, nas métricas sem dimensão. DynamoDB e idade das filas ficam só no dashboard, porque o sintoma chega como erro de Lambda ou 5xx da API. As DLQs têm alarme só em `prod`. O volume de logs usa um teto fixo de 100 MB por hora. A tabela abaixo mostra como cada linha fica.

| Severidade | Alerta | Condição inicial |
|---|---|---|
| Crítico | API 5xx elevado | 5xx > 5% por 10 min (mín. 20 requisições) |
| Crítico | Synthetics falhando | 2 execuções consecutivas falhas em landing, `/app`, `/api/health` ou `/agent/health` |
| Crítico | DLQ com mensagens | `ApproximateNumberOfMessagesVisible` > 0 por 5 min em qualquer DLQ (um alarme por DLQ, só em `prod`; ADR-0073) |
| Crítico | DynamoDB throttling / erros de sistema | Sem alarme próprio (ADR-0073): chega como erro de Lambda ou 5xx da API; dashboard "Mensageria e dados" |
| Crítico | Orçamento | AWS Budgets por conta (`dev` US$ 40/mês, `prod` US$ 50/mês; RNF-CUSTOS-009): alerta em 50% (informativo), 80% (alto) e 100% (crítico) do real e 100% do previsto (RNF-CUSTOS-003); Cost Anomaly Detection (RNF-CUSTOS-004) |
| Alto | Lambda erros | `Errors` > 0 em 5 min na conta em `prod`, > 2 em `dev` (métrica sem dimensão; ADR-0073); a função aparece no dashboard "Visão geral" |
| Alto | Lambda throttles | `Throttles` > 0 por 5 min na conta (ADR-0073) |
| Alto | Mensagens devolvidas à fila, só em `dev` | `EventFailed` > 4 em 1 h, somando todos os consumidores do ambiente (`MyFamilyPal`, `service=all`), inclusive o lote do catálogo, as sugestões de alimento e os avisos do SES. A janela é fixa: as 5 tentativas de uma mensagem só, divididas entre duas horas, não disparam. A função que devolve uma mensagem termina bem e não conta em `Errors` da Lambda; em `prod`, o alarme de cada DLQ cobre isso. Custa uma métrica de alarme e uma métrica própria (cerca de US$ 0,40 por mês) |
| Alto | Idade de mensagem SQS | Sem alarme próprio (ADR-0073): consumidor que falha ou é estrangulado aciona os alarmes de Lambda; dashboard "Mensageria e dados" |
| Alto | EventBridge | `FailedInvocations` > 0 por 5 min na conta (ADR-0073) |
| Alto | Assistente: falha de ferramenta | `ToolCall outcome=error` > 10% por 15 min |
| Alto | Assistente: proposta salva pela metade | Log `proposal.not_undone` do `api-agente` > 0 em 5 min: um command da proposta falhou e o que já tinha sido salvo não pôde ser desfeito ([ADR-0054](../02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) §5) |
| Alto | Assistente: custo LLM | `LlmEstimatedCostUsd` diário > limite configurado; `FamiliesOverLlmCap` > 0 (famílias que atingiram o teto de US$ 3/mês, RNF-CUSTOS-006); `AWS/Bedrock` throttling |
| Médio | Latência | p95 de queries > 1 s por 15 min; assistente primeiro token p95 > 6 s |
| Médio | Cognito/Auth | Pico de falhas de login; falha de Lambda de trigger entra no alarme de erros de Lambda da conta (ADR-0073) |
| Médio | WAF | Bloqueios > limite sugerido (ex.: 500/5 min) - sinal de ataque |
| Médio | Volume de logs | `IncomingBytes` > 100 MB numa hora (teto fixo, `observability.logVolumeAlarmMbPerHour`; ADR-0073) |
| Informativo | Mobile | Crashlytics: alerta de regressão/novos crashes (e-mail do Firebase); crash-free < 99% |
| Informativo | Flags | Flag `release` vencida (CI/backlog) |

Antes de criar um alarme, conte as métricas que ele soma (ADR-0073 §6). Ação padrão: cada alarme tem runbook em `04-componentes/<componente>/docs/runbook` e liga ao dashboard do ambiente. Alarmes de dev: sem e-mail, só no console, por escolha do responsável em 2026-12-26 (`DIV-2453`); severidade máxima "alto".

## 3. Dashboards iniciais (3 gratuitos por conta)

1. **Visão geral do ambiente**: disponibilidade e latência da API, 5xx, Synthetics, custo do dia, erros por função.
2. **Assistente**: tokens, custo estimado, latência, ferramentas (sucesso/erro/negadas), confirmações, guardrails.
3. **Mensageria e dados**: DLQs, idade de fila, EventBridge, DynamoDB, lag de projeção.
4. **Custos** (proposta da seção 4): é o quarto dashboard da conta, ~US$ 3/mês em `prod`; em `dev` os widgets de custo entram no dashboard 1 para ficar dentro dos 3 gratuitos.

Mobile e web usam os consoles Firebase e CloudWatch RUM (técnico) e GA4 (produto/funil, [ADR-0012](../02-decisoes-adr/0012-monitoramento-mobile-e-web.md#evolução-decidida-2026-12-07)).

## 4. Dashboard de custos (proposta, PQ-038)

O responsável pediu um dashboard para acompanhar custos, "na área de admin ou num app de infra" (PQ-038; requisito em RNF-CUSTOS-011 de [`custos`](../../../02-requisitos-nao-funcionais/01-sistema/custos/README.md)). **Proposta** em duas camadas; nenhuma cria componente novo.

### 4.1 Camada 1 — agora (sem código de produto, só IaC)

| Peça | Onde | O que mostra |
|---|---|---|
| **AWS Budgets** | Criados na conta `mfp-management` (pagadora), um por conta | Real × orçamento (`dev` US$ 40, `prod` US$ 50) e previsão do mês; alertas da seção 2 |
| **Cost Explorer** + *cost allocation tags* `env` e `component` (RNF-CUSTOS-005) | `mfp-management`; acesso de leitura das contas membro ao próprio custo habilitado | Custo diário/mensal por conta, por serviço AWS e por componente; base para a camada 2 |
| **Cost Anomaly Detection** | `mfp-management`, monitor por conta e por tag `component` | Picos (RNF-CUSTOS-004) |
| **CloudWatch dashboard "Custos"** | `mfp-prod` (e widgets equivalentes no dashboard 1 de `dev`), região `us-east-1` | (a) `AWS/Billing` `EstimatedCharges` por serviço — métrica publicada só em `us-east-1` e na conta pagadora, lida por widget entre contas (CloudWatch cross-account); como a região primária é `us-east-1` ([ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)), não há widget entre regiões; (b) custo do LLM do `api-agente` via EMF: `LlmTokens`, `LlmEstimatedCostUsd` por dia e acumulado no mês, **custo médio por família ativa** contra a meta (US$ 1) e o teto (US$ 3) de RNF-CUSTOS-006, `FamiliesOverLlmCap` e distribuição (p50/p95/máx.) do custo por família; (c) linhas de referência com o orçamento da conta |

Custo por família sem violar a regra de cardinalidade ([`padroes-obrigatorios.md` §3](padroes-obrigatorios.md)): o `api-agente` já precisa de um contador de tokens/custo por família e mês para aplicar o teto (DynamoDB, [`04-dados`](../04-dados/README.md)); as métricas publicam só agregados (média, percentis, contagem acima de 80%/100% do teto), nunca `familyId` como dimensão. Investigar uma família específica é consulta administrativa (camada 2), não métrica.

### 4.2 Camada 2 — quando o backoffice existir

Visão **"Custos"** no `web-admin-app`, só para administradores da plataforma:

- Rota administrativa `AdminGetCostSummary` (convenção `Admin<Nome>` da [API administrativa](../03-cqrs-e-eventos/README.md#22-rotas-administrativas-backoffice)) lê um **retrato diário** já pronto; a tela nunca chama a AWS direto.
- O retrato é gerado por uma função agendada (EventBridge Scheduler, 1×/dia) na conta `mfp-prod`, que chama a **Cost Explorer API** da própria conta (US$ 0,01 por requisição — 1-5 chamadas/dia ≈ US$ 0,30-1,50/mês) e soma o consumo de LLM por família; grava em DynamoDB com TTL. Atualização diária atende RNF-CUSTOS-011.
- Mostra: custo do mês por serviço/componente × orçamento, custo de LLM total e por família (lista das que passaram de 80% do teto, com identificação só no backoffice, que já é área autorizada), tendência de 30 dias.

### 4.3 Por que não um "app de infra" separado agora

Seria mais um frontend com autenticação, pipeline, hospedagem, RNF e runbook para mostrar dados que o console (camada 1) e o backoffice (camada 2) já cobrem; o backoffice já terá autenticação de administrador da plataforma (IdP do backoffice adiado, PQ-063). **Reavaliar** se pessoas fora do backoffice precisarem de visão consolidada de várias contas, ou se o número de fontes de custo (ex.: outro provedor de LLM, lojas, Google) crescer a ponto de exigir um painel dedicado.
