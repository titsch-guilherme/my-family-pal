---
id: ARQ-CATALOGO-TAREFAS-CALENDARIO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0086, ADR-0087, ADR-0088, ADR-0089, ADR-0090]
afeta: [servico-tarefas-e-calendario, servico-notificacoes, api-agente, web-app, app-android, app-ios]
atualizado: 2026-12-24
---

# Catálogo — `servico-tarefas-e-calendario` e `servico-notificacoes`

Commands, queries e eventos do módulo `01-requisitos-funcionais/08-tarefas-e-calendario`. **Proposta** para os requisitos aprovados em 2026-12-24. Os schemas estão em [`codigo/contratos/planner`](../../../codigo/contratos/planner/README.md) e [`codigo/contratos/notifications`](../../../codigo/contratos/notifications/README.md); os campos exatos são os de lá.

Convenções (envelope, versionamento, idempotência): [`README.md`](README.md). Endereços: `/api/planner/v1/...` e `/api/notifications/v1/...`.

## Regras comuns

- **Chave da ocorrência (`occurrenceKey`):** série, data prevista original, membro (ou `open`) e parte do dia, na rotina. É opaca para o cliente (ADR-0087).
- **Estados calculados:** "em branco", "pendente" e "não feita" saem na leitura. Não há evento quando uma ocorrência muda de estado só pela passagem do tempo.
- **Alcance (`scope`):** `this`, `thisAndFollowing` ou `all`.
- **Datas (`DEC-1244`):** a tarefa é ligada a uma data (`YYYY-MM-DD`) e o cliente envia a data pedida e a de hoje dele (`today`). Horas são instantes em UTC. `recurrence.timeZone` (fuso do aparelho de quem criou) só existe em repetição com hora (TAR-P-19). O evento de dia inteiro com lembrete leva `timeZone` pelo mesmo motivo: as 9h são as da pessoa (PQ-1265).
- **Privacidade:** eventos de domínio nunca levam título, descrição, local, notas nem link. A exceção é o título do lembrete, que vai cifrado (`RNF-PRIV-019`).
- **Concorrência:** editar exige `expectedVersion`; marcar é gravação condicional, e a segunda marcação devolve o estado atual.
- **Consumidos:** os eventos de membro, papel, conta e família do `servico-identidade-familia`, para a projeção de membros e a exclusão de dados.

## `servico-tarefas-e-calendario` (slug `planner`)

### Commands

| ID | Quem pode | Entrada principal | Eventos | Ferramenta do assistente | Confirmação | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-CreateRoutine` | adulto da família | `title`, `icon`, `description?`, `memberIds`, `recurrence`, `dayParts`, `startDate`, `stars?` (0 a 10), `durationMinutes?` (1 a 180), `saveAsTemplate?` | `EVT-TaskCreated`, `EVT-TaskTemplateSaved` | `create_routine` | simples | RF-TAR-ROTINA-001, RF-TAR-ROTINA-003, RF-TAR-MODELO-002, RF-TAR-ESTRELA-001, RF-TAR-HABITO-003 |
| `CMD-CreateChore` | adulto da família | `title`, `icon`, `description?`, `assignment` (`members`, `rotation` ou `open`), `date?`, `time?`, `recurrence?` (`scheduled` ou `afterCompletion`), `reminder?`, `stars?`, `durationMinutes?`, `saveAsTemplate?` | `EVT-TaskCreated`, `EVT-TaskTemplateSaved`, `EVT-ReminderScheduled` | `create_chore` | simples | RF-TAR-CHORE-001, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-MODELO-002, RF-TAR-ESTRELA-001, RF-TAR-HABITO-003, RF-TAR-LEMBRETE-002 |
| `CMD-UpdateTask` | adulto da família | `seriesId`, `occurrenceKey?`, `scope` (`this`, `thisAndFollowing`), `memberScope?`, `changes`, `today`, `expectedVersion` | `EVT-TaskUpdated`, `EVT-ReminderScheduled`, `EVT-ReminderCancelled` | `update_task` | condicional | RF-TAR-QUADRO-007, RF-TAR-ESTRELA-001, RF-TAR-HABITO-003, RF-TAR-LEMBRETE-002 |
| `CMD-DeleteTask` | adulto da família | `seriesId`, `occurrenceKey?`, `scope` (`this`, `thisAndFollowing`, `all`), `today` | `EVT-TaskDeleted`, `EVT-ReminderCancelled` | `delete_task` | condicional | RF-TAR-QUADRO-008 |
| `CMD-CompleteTaskOccurrence` | adulto; dependente com conta (as próprias e as livres) | `occurrenceKey`, `completedBy?`, `date`, `today` (até 7 dias atrás) | `EVT-TaskOccurrenceCompleted`, `EVT-TaskDayCompleted`, `EVT-StarsChanged`, `EVT-ReminderCancelled` | `complete_task` | nenhuma | RF-TAR-QUADRO-005, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-003, RF-TAR-CHORE-002, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-ESTRELA-002, RF-TAR-HABITO-004 |
| `CMD-ReopenTaskOccurrence` | adulto; dependente com conta (as próprias e as livres) | `occurrenceKey`, `today` | `EVT-TaskOccurrenceReopened`, `EVT-TaskOccurrenceClaimed`, `EVT-StarsChanged`, `EVT-ReminderScheduled` | `complete_task` | nenhuma | RF-TAR-QUADRO-005, RF-TAR-ESTRELA-002 |
| `CMD-SkipTaskOccurrence` | adulto da família | `occurrenceKey`, `today` | `EVT-TaskOccurrenceSkipped`, `EVT-ReminderCancelled` | `skip_task` | nenhuma | RF-TAR-QUADRO-006 |
| `CMD-UnskipTaskOccurrence` | adulto da família | `occurrenceKey`, `today` | `EVT-TaskOccurrenceUnskipped`, `EVT-TaskOccurrenceClaimed`, `EVT-ReminderScheduled` | `skip_task` | nenhuma | RF-TAR-QUADRO-006 |
| `CMD-ClaimTaskOccurrence` | adulto; dependente com conta | `occurrenceKey`, `release?`, `today` | `EVT-TaskOccurrenceClaimed`, `EVT-ReminderScheduled`, `EVT-ReminderCancelled` | `claim_task` | nenhuma | RF-TAR-CHORE-005 |
| `CMD-SaveTaskTemplate` | adulto da família | `seriesId` ou `template`, `replaceTemplateId?`, `allowDuplicate?` | `EVT-TaskTemplateSaved` | `save_task_template` | nenhuma | RF-TAR-MODELO-001 |
| `CMD-UpdateTaskTemplate` | adulto da família | `templateId`, `changes`, `expectedVersion` | `EVT-TaskTemplateSaved` | não exposto | nenhuma | RF-TAR-MODELO-003 |
| `CMD-DeleteTaskTemplate` | adulto da família | `templateId` | `EVT-TaskTemplateDeleted` | não exposto | simples | RF-TAR-MODELO-003 |
| `CMD-SaveReward` | adulto da família | `rewardId?`, `title`, `icon`, `description?`, `cost` (1 a 1.000), `memberIds?`, `expectedVersion?` | `EVT-RewardSaved` | não exposto | nenhuma | RF-TAR-ESTRELA-004 |
| `CMD-DeleteReward` | adulto da família | `rewardId` | `EVT-RewardDeleted` | não exposto | simples | RF-TAR-ESTRELA-004 |
| `CMD-RedeemReward` | adulto; dependente com conta (só para si, vira pedido) | `rewardId`, `memberId`, `expectedCost` | `EVT-RewardRequested` ou `EVT-RewardRedeemed`, `EVT-StarsChanged` | `redeem_reward` | simples | RF-TAR-ESTRELA-005 |
| `CMD-DecideRewardRequest` | adulto da família | `requestId`, `decision` (`accept`, `decline`) | `EVT-RewardRedeemed`, `EVT-StarsChanged` ou `EVT-RewardRequestDeclined` | não exposto | nenhuma | RF-TAR-ESTRELA-005 |
| `CMD-AdjustStars` | adulto da família | `memberId`, `amount` (−100 a 100, sem 0), `reason` | `EVT-StarsChanged` | `adjust_stars` | simples | RF-TAR-ESTRELA-006 |
| `CMD-CreateEvent` | adulto da família | `title`, `when` (`start` e `end?` em UTC, ou `startDate` e `endDate?` no dia inteiro), `memberIds?`, `location?`, `notes?`, `recurrence?`, `reminders?`, `timeZone?` | `EVT-CalendarEventCreated`, `EVT-ReminderScheduled` | `create_event` | simples | RF-TAR-CALENDARIO-002, RF-TAR-LEMBRETE-003 |
| `CMD-UpdateEvent` | adulto da família | `eventId`, `occurrenceDate?`, `scope`, `changes`, `expectedVersion` | `EVT-CalendarEventUpdated`, `EVT-ReminderScheduled`, `EVT-ReminderCancelled` | `update_event` | simples | RF-TAR-CALENDARIO-003, RF-TAR-LEMBRETE-003 |
| `CMD-DeleteEvent` | adulto da família | `eventId`, `occurrenceDate?`, `scope` | `EVT-CalendarEventDeleted`, `EVT-ReminderCancelled` | `delete_event` | simples | RF-TAR-CALENDARIO-003 |
| `CMD-StartCalendarConnection` | adulto da família; com `connectionId`, só quem conectou | `provider` (`google`), `platform`, `connectionId?` (reconectar) | — | não exposto | nenhuma | RF-TAR-AGENDA-001, RF-TAR-AGENDA-005 |
| `CMD-FinishCalendarConnection` | adulto da família que começou | `state`, `code` | `EVT-CalendarAccountConnected` | não exposto | nenhuma | RF-TAR-AGENDA-001, RF-TAR-AGENDA-005 |
| `CMD-SubscribeCalendarLink` | adulto da família; com `calendarId`, só quem conectou | `calendarId?` (trocar o link que parou), `url`, `name`, `ownerMemberId?`, `detail` | `EVT-ExternalCalendarAdded` ou `EVT-ExternalCalendarUpdated` | não exposto | nenhuma | RF-TAR-AGENDA-002, RF-TAR-AGENDA-005 |
| `CMD-UpdateExternalCalendar` | quem conectou | `calendarId`, `enabled`, `name`, `ownerMemberId?`, `detail` (`full`, `busyOnly`) | `EVT-ExternalCalendarUpdated` | não exposto | nenhuma | RF-TAR-AGENDA-003 |
| `CMD-RefreshExternalCalendar` | adulto da família | `calendarId?`; no máximo uma vez por minuto | `EVT-ExternalCalendarSynced` | não exposto | nenhuma | RF-TAR-AGENDA-004 |
| `CMD-RemoveExternalCalendar` | quem conectou; administrador | `calendarId` | `EVT-ExternalCalendarRemoved` | não exposto | simples | RF-TAR-AGENDA-006 |
| `CMD-DisconnectCalendarAccount` | quem conectou; administrador | `connectionId` | `EVT-CalendarAccountDisconnected` | não exposto | simples | RF-TAR-AGENDA-006 |

### Queries

| ID | Quem pode | Parâmetros | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|
| `QRY-GetTaskBoard` | qualquer membro (dependente com conta: o próprio grupo e as livres) | `from`, `days` (1 a 7), `today` | `list_tasks` | RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-009, RF-TAR-ROTINA-002, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-007 |
| `QRY-GetTask` | qualquer membro (dependente com conta: as próprias e as livres) | `seriesId`, `occurrenceKey?`, `today` | `list_tasks` | RF-TAR-QUADRO-007, RF-TAR-LEMBRETE-004 |
| `QRY-SearchTasks` | qualquer membro (dependente com conta: as próprias e as livres) | `text`, `today`, `nextToken?` | `list_tasks` | RF-TAR-QUADRO-004 |
| `QRY-ListTaskTemplates` | adulto da família | — | `list_task_templates` | RF-TAR-MODELO-002 |
| `QRY-GetStars` | qualquer membro (dependente com conta: só as próprias) | `memberId?`, `nextToken?` | `get_stars` | RF-TAR-ESTRELA-003 |
| `QRY-ListRewards` | qualquer membro (dependente com conta: só as que valem para ele) | — ; adultos recebem também os pedidos abertos | `list_rewards` | RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005 |
| `QRY-GetHabitProgress` | qualquer membro (dependente com conta: só as próprias) | `seriesId`, `memberId`, `month`, `today` | `get_habit_progress` | RF-TAR-HABITO-001, RF-TAR-HABITO-002 |
| `QRY-ListCalendarEntries` | qualquer membro (dependente com conta: os próprios e os da família toda) | `from`, `to` (até 6 semanas), `today`, `includeChores?` | `list_calendar_events` | RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007 |
| `QRY-GetEvent` | qualquer membro (mesma regra) | `eventId`, `occurrenceDate?` | `list_calendar_events` | RF-TAR-CALENDARIO-001, RF-TAR-LEMBRETE-004 |
| `QRY-SearchCalendar` | qualquer membro (mesma regra) | `text`, `today`, `nextToken?` | `list_calendar_events` | RF-TAR-CALENDARIO-005 |
| `QRY-ListCalendarConnections` | adulto da família | — | não exposto | RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005 |

O calendário também usa, direto no app, `QRY-GetWeeklyMenu` (alimentação) e `QRY-GetWorkoutPlan` (saúde) para as camadas (`RF-TAR-CALENDARIO-006`).

### Eventos

| ID | Conteúdo principal | Requisitos |
|---|---|---|
| `EVT-TaskCreated` | `seriesId`, `type`, `memberIds`, `open` | RF-TAR-ROTINA-001, RF-TAR-CHORE-001 |
| `EVT-TaskUpdated` | `seriesId`, `scope`, `newSeriesId?` | RF-TAR-QUADRO-007 |
| `EVT-TaskDeleted` | `seriesId`, `scope` | RF-TAR-QUADRO-008 |
| `EVT-TaskOccurrenceCompleted` | `occurrenceKey`, `type`, `completedBy`, `completedAt` | RF-TAR-QUADRO-005 |
| `EVT-TaskOccurrenceReopened` | `occurrenceKey` | RF-TAR-QUADRO-005 |
| `EVT-TaskOccurrenceSkipped` | `occurrenceKey` | RF-TAR-QUADRO-006 |
| `EVT-TaskOccurrenceUnskipped` | `occurrenceKey` | RF-TAR-QUADRO-006 |
| `EVT-TaskOccurrenceClaimed` | `occurrenceKey`, `memberId` ou vazio na devolução, também quando desfazer a vez anterior devolve a que alguém tinha pegado | RF-TAR-CHORE-005 |
| `EVT-TaskDayCompleted` | `memberId`, `date`; uma vez por membro e data | RF-TAR-QUADRO-010 |
| `EVT-TaskTemplateSaved` | `templateId` | RF-TAR-MODELO-001 |
| `EVT-TaskTemplateDeleted` | `templateId` | RF-TAR-MODELO-003 |
| `EVT-StarsChanged` | `memberId`, `amount`, `kind` (`earned`, `reversed`, `redeemed`, `adjusted`), sem o motivo | RF-TAR-ESTRELA-002, RF-TAR-ESTRELA-005, RF-TAR-ESTRELA-006 |
| `EVT-RewardSaved` | `rewardId`, `cost` | RF-TAR-ESTRELA-004 |
| `EVT-RewardDeleted` | `rewardId` | RF-TAR-ESTRELA-004 |
| `EVT-RewardRequested` | `requestId`, `rewardId`, `memberId` | RF-TAR-ESTRELA-005 |
| `EVT-RewardRedeemed` | `rewardId`, `memberId`, `cost` | RF-TAR-ESTRELA-005 |
| `EVT-RewardRequestDeclined` | `requestId`, `memberId` | RF-TAR-ESTRELA-005 |
| `EVT-CalendarEventCreated` | `eventId`, `memberIds` | RF-TAR-CALENDARIO-002 |
| `EVT-CalendarEventUpdated` | `eventId`, `scope` | RF-TAR-CALENDARIO-003 |
| `EVT-CalendarEventDeleted` | `eventId`, `scope` | RF-TAR-CALENDARIO-003 |
| `EVT-CalendarAccountConnected` | `connectionId`, `provider` | RF-TAR-AGENDA-001 |
| `EVT-CalendarAccountDisconnected` | `connectionId`, `reason` | RF-TAR-AGENDA-006 |
| `EVT-CalendarConnectionBroken` | `connectionId` ou `calendarId`, `reason` | RF-TAR-AGENDA-005 |
| `EVT-ExternalCalendarAdded` | `calendarId`, `kind` | RF-TAR-AGENDA-002 |
| `EVT-ExternalCalendarUpdated` | `calendarId`, `enabled`, `detail` | RF-TAR-AGENDA-003 |
| `EVT-ExternalCalendarRemoved` | `calendarId` | RF-TAR-AGENDA-006 |
| `EVT-ExternalCalendarSynced` | `calendarId`, contagens | RF-TAR-AGENDA-004 |
| `EVT-ReminderScheduled` | `reminderId`, `fireAt`, `itemAt`, `recipientMemberIds`, `category`, `target`, título cifrado | RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003 |
| `EVT-ReminderCancelled` | `reminderId` | RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003 |

## `servico-notificacoes` (slug `notifications`)

### Commands

| ID | Quem pode | Entrada principal | Eventos | Ferramenta do assistente | Confirmação | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-RegisterDevice` | self | `deviceId`, `platform`, `pushToken`, `locale` | `EVT-DeviceRegistered` | não exposto | nenhuma | RF-TAR-LEMBRETE-001 |
| `CMD-UnregisterDevice` | self | `deviceId` | — | não exposto | nenhuma | RF-TAR-LEMBRETE-001 |
| `CMD-UpdateReminderPreferences` | self | `chores`, `events`, `hideDetails` | — | não exposto | nenhuma | RF-TAR-LEMBRETE-005 |

### Queries

| ID | Quem pode | Parâmetros | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|
| `QRY-GetReminderPreferences` | self | — | não exposto | RF-TAR-LEMBRETE-005 |

### Eventos

| ID | Conteúdo principal | Requisitos |
|---|---|---|
| `EVT-DeviceRegistered` | `deviceId`, `platform` | RF-TAR-LEMBRETE-001 |

Consome `EVT-ReminderScheduled` e `EVT-ReminderCancelled`, de qualquer serviço que use lembretes, e os eventos de conta e membro para apagar aparelhos.

## Perguntas em aberto

PQ-1264 (desmarcar ou desfazer o pulo agenda o lembrete de novo?) e PQ-1265 (fuso do lembrete de evento de dia inteiro), em [`perguntas-em-aberto.md`](../../../08-governanca/backlog/perguntas-em-aberto.md#pq-1264). Os schemas já seguem as sugestões. As TAR-P-01 a TAR-P-24 foram decididas em 2026-12-24.
