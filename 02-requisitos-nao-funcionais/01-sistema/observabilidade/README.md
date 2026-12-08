---
id: RNF-OBS
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# observabilidade

## Descrição

Capacidade de entender o comportamento do sistema em produção por logs, métricas e traces, com custo baixo em baixo volume. Este documento define **o que** deve ser observável; **ferramentas e decisões** estão em [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/`](../../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/). Critérios de escolha: menor custo operacional em baixo volume, nativo AWS primeiro, Firebase para mobile. PII e dados de saúde em telemetria seguem [privacidade-e-conformidade](../privacidade-e-conformidade/README.md).

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-OBS-001 | Logs estruturados (JSON) com campos padrão | % de logs conformes | 100% com `timestamp`, `level`, `service`, `env`, `trace_id`, `request_id`, `familyId` (pseudonimizado se exigido) e `event` | Teste de esquema de log no CI | servicos-cqrs, api-agente | proposto |
| RNF-OBS-002 | Trace ponta a ponta de uma ação do usuário | Cobertura de spans | Um `trace_id` propagado do cliente (app/web) até CloudFront, API, serviços, eventos e LLM em >= 95% das requisições | Trace sintético; consulta de amostra | todos | proposto |
| RNF-OBS-003 | Sem PII/dados de saúde em logs, traces e métricas | Incidentes de vazamento em telemetria | 0; campos sensíveis (e-mail, nome, peso, medidas, conteúdo de chat) mascarados ou omitidos | Testes de redação; varredura periódica de logs | todos | proposto |
| RNF-OBS-004 | Métricas de negócio e de plataforma (RED/USE) por serviço | Painéis | Latência, taxa de erro, taxa de requisições, filas/DLQ, concorrência e tokens LLM por serviço visíveis em painel | Painel versionado em IaC | todos | proposto |
| RNF-OBS-005 | Alertas acionáveis | Tempo de detecção; falsos positivos | Alertas para SLO (RNF-DISP-001), DLQ, erro 5xx, custo (RNF-CUSTOS-003/004), falha de login; detecção <= 5 min; cada alerta com runbook | Revisão trimestral de alertas | todos | proposto |
| RNF-OBS-006 | Crash e erros nos clientes | Crash-free sessions | Coleta de crashes e erros em apps/web com versão e build | Painel de estabilidade | apps, web | proposto |
| RNF-OBS-007 | Auditoria separada da telemetria operacional | Imutabilidade/retenção | Eventos de auditoria (acesso a dados, ações do agente, admin) em armazenamento imutável na conta de segurança | Verificação de configuração | api-agente, web-admin-app, servicos-cqrs | proposto |
| RNF-OBS-009 | Google Analytics 4 (GA4) nos frontends web, com consentimento (decisão do responsável, iteração 07) | Conformidade | GA4 em `landing-page`, `web-app` e `web-admin-app` só carrega após consentimento de cookies (RNF-PRIV-014); sem PII, dados de saúde, de dependentes ou conteúdo de chat nos eventos; IP anonimizado; propriedade/stream por ambiente | Varredura de requisições (nada para `google-analytics.com`/`googletagmanager.com` antes do consentimento); revisão dos eventos | landing-page, web-app, web-admin-app | proposto |
| RNF-OBS-010 | Dashboard de custos como parte da observabilidade | Painel | Painel de custos conforme RNF-CUSTOS-011 versionado junto aos painéis de RNF-OBS-004 | Painel em IaC | infra, web-admin-app | proposto |
| RNF-OBS-008 | Retenção e amostragem controladas | Ver RNF-CUSTOS-007 | Conforme custos | IaC | todos | proposto |

## Cenários de qualidade

### Cenário 1: diagnóstico de erro de usuário
- Fonte: usuário reporta falha ao salvar uma receita.
- Resposta: com o `request_id`, o responsável encontra o trace completo e o log do serviço em minutos, sem PII.
- Medida: RNF-OBS-001/002/003.

## Estratégia de verificação

Testes de formato e redação de logs no CI, trace sintético, painel e alertas versionados, revisão trimestral.

## Componentes afetados

Todos; clientes enviam `trace_id`/`request_id` e crashes.

## Perguntas em aberto

- Quais identificadores podem aparecer em log (ID interno opaco da família: sim?).
- Quem é de plantão e qual canal recebe alertas (e-mail, SNS, chat)?
