---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-NOTIFICACOES-COMMAND-SIDE
status: proposto
deriva_de: [codigo/servicos/servicos-cqrs/servico-notificacoes, ADR-0033, ADR-0089]
afeta: [servico-notificacoes]
atualizado: 2026-12-24
---

# command-side (`@mfp/servico-notificacoes-command`)

Três funções Lambda, cada uma com a própria role.

| Função | Entrada | O que faz |
|---|---|---|
| `lambda` | API Gateway | `RegisterDevice`, `UnregisterDevice`, `UpdateReminderPreferences` |
| `intake` | Fila dos eventos `mfp.planner.Reminder*` e `mfp.family.*` | Guarda o pedido e os membros, cria e desfaz agendamentos |
| `delivery` | Fila dos lembretes que venceram | Confere, decifra o título e envia pelo FCM. É a única com a chave dos títulos |

Sair da conta apaga o aparelho mesmo de quem já deixou a família: `UnregisterDevice` só confere de quem é o aparelho.

## Configuração (variáveis definidas no IaC)

| Variável | Função | Uso |
|---|---|---|
| `SERVICE_ENV`, `STORE`, `TABLE_NAME`, `PSEUDONYM_SECRET_ID`, `SERVICE_VERSION`, `LOG_LEVEL`, `PORT` | todas | Como no [`_template-servico`](../../_template-servico/command-side/README.md) |
| `DELIVERY_QUEUE_URL` | `intake`, `delivery` | Fila dos lembretes a enviar |
| `DELIVERY_QUEUE_ARN`, `SCHEDULE_GROUP`, `SCHEDULE_ROLE_ARN` | `intake` | Onde e com que role os agendamentos são criados |
| `REMINDER_KMS_KEY_ID` | `delivery` | Chave dos títulos |
| `FCM_PROJECT_ID`, `FCM_CREDENTIALS` | `delivery` | Projeto do Firebase e configuração da federação, sem segredo. As duas ou nenhuma |

## Testes (`pnpm test`)

`rf-tar-lembrete.test.ts` (cenários do RF-TAR-LEMBRETE), `delivery.test.ts` (repetição, atraso, token recusado), `http.test.ts`, `adapters.test.ts` (clientes simulados do DynamoDB, Scheduler, SQS e FCM) e `architecture.test.ts`.
