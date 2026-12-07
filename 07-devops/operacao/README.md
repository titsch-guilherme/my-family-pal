---
id: DEVOPS-OPERACAO
status: rascunho
deriva_de: [03-arquitetura/01-sistema/07-infraestrutura, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia]
afeta: [api-agente, servicos-cqrs, landing-page, web-app, web-admin-app, app-android, app-ios]
atualizado: 2026-12-07
---

# Operação

Esqueleto de como o sistema é operado em produção. O **detalhamento de observabilidade** (logs, métricas, traces, alertas, SLOs, feature toggles) é de [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/README.md); aqui só se organiza o uso disso no dia a dia. Runbooks de um único componente ficam em `04-componentes/<componente>/docs/runbook`.

## 1. Monitoramento e alertas

- Alertas e SLOs sugeridos: [`alertas-e-slos.md`](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md).
- Canal de alerta: SNS → e-mail/chat (definir destinatários).
- Painéis: 3 dashboards por ambiente ([ADR-0011](../../03-arquitetura/01-sistema/02-decisoes-adr/0011-metricas-alertas-e-dashboards.md)).
- Custo: AWS Budgets e Cost Anomaly Detection por conta; custo de LLM acompanhado no dashboard do assistente.

## 2. Incidentes (a detalhar)

- Severidades: usar as de `alertas-e-slos.md`.
- Fluxo mínimo: detectar → avaliar severidade → mitigar (rollback, feature toggle, bloqueio no WAF) → comunicar → registrar em `08-governanca/atas-e-decisoes` → pós-incidente com ações.
- Incidente com dados pessoais/saúde: seguir o RNF de privacidade (comunicação à ANPD/titulares quando aplicável).

## 3. Runbooks globais (a escrever)

| Runbook | Quando |
|---|---|
| Acesso break-glass a `prod` | Incidente que exige ação fora do pipeline |
| Rollback de deploy (frontends, funções, agente, infraestrutura) | Regressão após release |
| Desligar funcionalidade por feature toggle (kill switch) | Erro funcional sem deploy |
| Bloquear tráfego abusivo no WAF / reduzir limites do `/agent` | Ataque ou custo de LLM fora do normal |
| Restaurar tabela DynamoDB (PITR) e objetos S3 (versionamento) | Perda/corrupção de dados |
| Rotacionar segredos (Google OAuth, provedores de mensagem) | Vazamento ou rotina |
| Indisponibilidade do Google/Cognito no login | Falha de IdP |
| Indisponibilidade ou cota do Bedrock | Assistente degradado |
| Alarme de orçamento/anomalia de custo | Gasto inesperado |
| Reprocessar mensagens de DLQ | Falha de consumidor de eventos |
| Renovação/erro de certificado ou DNS | Falha na borda |

## 4. Backups e recuperação

- DynamoDB: PITR nas tabelas de `prod` (35 dias); backups sob demanda antes de migrações.
- S3: versionamento nos buckets de dados de usuário e de frontends.
- Cognito: sem backup nativo de usuários; avaliar exportação periódica de atributos (pergunta em aberto, depende do ADR de identidade).
- RTO/RPO: definidos no RNF [`disponibilidade-e-resiliencia`](../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md).

## 5. Rotinas

| Rotina | Frequência |
|---|---|
| Revisar alarmes disparados e custo por conta | Semanal |
| Revisar drift e achados do GuardDuty/Security Hub | Semanal |
| Revisar feature flags vencidas | Mensal |
| Atualizar dependências e CDK | Mensal |
| Testar restauração de backup em `dev` | Trimestral |
| Revisar acessos no Identity Center | Trimestral |

## Perguntas em aberto

1. Quem recebe alertas e em que horário (há plantão)?
2. Ferramenta de status público para usuários (página de status)?
