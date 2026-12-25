---
id: CODIGO-CONTRATOS-PLANNER
status: proposto
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md, ADR-0086, ADR-0087, ADR-0088, ADR-0090, ADR-0018]
afeta: [servico-tarefas-e-calendario, servico-notificacoes, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# contratos/planner

JSON Schema (draft 2020-12) dos commands, queries e eventos do `servico-tarefas-e-calendario` (slug `planner`, rotas `/api/planner/v1/...`): 27 commands, 11 queries e 29 eventos. Casa legível: [`catalogo-tarefas-e-calendario.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md); divergência entre os dois é defeito.

- **Commands** (`commands/<Nome>.v1.json`): schema do corpo do `POST`, com `additionalProperties: false`. `x-contract` traz rota, autorização, eventos e requisitos; `x-assistant` traz `exposed`, `tool`, `confirmation` e `description`.
- **Queries** (`queries/<Nome>.v1.json`): `params` (query string) e `result` (corpo da resposta).
- **Eventos** (`events/<Nome>.v1.json`): schema do campo `data` do envelope CloudEvents 1.0 (`type` = `mfp.planner.<Nome>.v1`).
- **Datas (`DEC-1244`):** a tarefa é de uma data (`AAAA-MM-DD`), e o cliente manda `today`, a data de hoje no aparelho. Hora é sempre instante em UTC. `timeZone` só existe na repetição com hora (TAR-P-19) e no lembrete de evento de dia inteiro (PQ-1265).
- **Privacidade (`RNF-PRIV-019`):** nenhum evento leva título, descrição, local, notas nem link. A exceção é o título do lembrete, cifrado.
- **O serviço confere o que o schema não alcança:** papel e família de quem pede, limites por família, ordem de datas, o tipo da série em `UpdateTask`, `timeZone` presente só quando a repetição tem hora ou o evento de dia inteiro tem lembrete, e a antecedência certa para evento com hora ou de dia inteiro.
- **Testes:** `tests/schemas.test.ts` compila todos os schemas no Ajv 2020, e `tests/planner-contracts.test.ts` confere as regras que o próprio schema impõe.

| Contrato | O que faz | Ferramenta do assistente | Requisitos |
|---|---|---|---|
| [`CMD-CreateRoutine`](commands/CreateRoutine.v1.json) | Cria uma rotina para um ou mais membros, nas partes do dia escolhidas. Não acumula, não cobra e não tem lembrete. | `create_routine` | RF-TAR-ROTINA-001, RF-TAR-ROTINA-003, RF-TAR-MODELO-002, RF-TAR-ESTRELA-001, RF-TAR-HABITO-003 |
| [`CMD-CreateChore`](commands/CreateChore.v1.json) | Cria uma tarefa doméstica: de membros, em revezamento ou livre, com data, hora e repetição opcionais. | `create_chore` | RF-TAR-CHORE-001, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-MODELO-002, RF-TAR-ESTRELA-001, RF-TAR-HABITO-003, RF-TAR-LEMBRETE-002 |
| [`CMD-UpdateTask`](commands/UpdateTask.v1.json) | Muda uma tarefa: só esta vez ou esta e as próximas. O que já passou não muda. | `update_task` | RF-TAR-QUADRO-007, RF-TAR-ESTRELA-001, RF-TAR-HABITO-003, RF-TAR-LEMBRETE-002 |
| [`CMD-DeleteTask`](commands/DeleteTask.v1.json) | Exclui uma tarefa: só esta vez, esta e as próximas (mantém o histórico) ou tudo (apaga o histórico). | `delete_task` | RF-TAR-QUADRO-008 |
| [`CMD-CompleteTaskOccurrence`](commands/CompleteTaskOccurrence.v1.json) | Marca uma ocorrência como feita. Vale a primeira marcação: a segunda recebe o estado atual, sem erro. Na livre já feita, um adulto pode trocar quem fez. | `complete_task` | RF-TAR-QUADRO-005, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-003, RF-TAR-CHORE-002, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-ESTRELA-002, RF-TAR-HABITO-004 |
| [`CMD-ReopenTaskOccurrence`](commands/ReopenTaskOccurrence.v1.json) | Desmarca uma ocorrência feita, tira as mesmas estrelas e desfaz a próxima, se ela veio da conclusão. Antes da hora marcada, o lembrete é agendado de novo. | `complete_task` | RF-TAR-QUADRO-005, RF-TAR-ESTRELA-002 |
| [`CMD-SkipTaskOccurrence`](commands/SkipTaskOccurrence.v1.json) | Pula uma ocorrência de tarefa que se repete: sai do total do dia e não vira pendência. | `skip_task` | RF-TAR-QUADRO-006 |
| [`CMD-UnskipTaskOccurrence`](commands/UnskipTaskOccurrence.v1.json) | Desfaz o pulo, enquanto não começar outra ocorrência. Antes da hora marcada, o lembrete é agendado de novo. | `skip_task` | RF-TAR-QUADRO-006 |
| [`CMD-ClaimTaskOccurrence`](commands/ClaimTaskOccurrence.v1.json) | Pega uma tarefa livre só desta vez, ou a devolve. Vale quem pegou primeiro. | `claim_task` | RF-TAR-CHORE-005 |
| [`CMD-SaveTaskTemplate`](commands/SaveTaskTemplate.v1.json) | Guarda um modelo na caixa de tarefas, de uma tarefa existente ou do formulário. Título e tipo repetidos sem `replaceTemplateId` nem `allowDuplicate` respondem 409 `template-exists`. | `save_task_template` | RF-TAR-MODELO-001 |
| [`CMD-UpdateTaskTemplate`](commands/UpdateTaskTemplate.v1.json) | Muda um modelo da caixa de tarefas. As tarefas criadas dele não mudam. | não exposto | RF-TAR-MODELO-003 |
| [`CMD-DeleteTaskTemplate`](commands/DeleteTaskTemplate.v1.json) | Exclui um modelo da caixa de tarefas. As tarefas criadas dele ficam. | não exposto | RF-TAR-MODELO-003 |
| [`CMD-SaveReward`](commands/SaveReward.v1.json) | Cria ou muda uma recompensa da família. Resgates feitos não mudam. | não exposto | RF-TAR-ESTRELA-004 |
| [`CMD-DeleteReward`](commands/DeleteReward.v1.json) | Exclui uma recompensa. Pedidos sem resposta são cancelados e as estrelas voltam; os resgates ficam no histórico. | não exposto | RF-TAR-ESTRELA-004 |
| [`CMD-RedeemReward`](commands/RedeemReward.v1.json) | Troca estrelas por uma recompensa. O adulto resgata; o dependente com conta faz um pedido, que reserva as estrelas. Sem saldo, 422 `insufficient-stars` com o saldo atual. | `redeem_reward` | RF-TAR-ESTRELA-005 |
| [`CMD-DecideRewardRequest`](commands/DecideRewardRequest.v1.json) | Aceita ou recusa o pedido de um dependente. Recusar devolve as estrelas reservadas. | não exposto | RF-TAR-ESTRELA-005 |
| [`CMD-AdjustStars`](commands/AdjustStars.v1.json) | Dá ou tira estrelas de um membro, com motivo. É sempre uma linha nova no histórico. | `adjust_stars` | RF-TAR-ESTRELA-006 |
| [`CMD-CreateEvent`](commands/CreateEvent.v1.json) | Cria um evento da família, com hora ou de dia inteiro. | `create_event` | RF-TAR-CALENDARIO-002, RF-TAR-LEMBRETE-003 |
| [`CMD-UpdateEvent`](commands/UpdateEvent.v1.json) | Muda um evento da família: só este, este e os próximos ou todos. Evento de agenda conectada é recusado. | `update_event` | RF-TAR-CALENDARIO-003, RF-TAR-LEMBRETE-003 |
| [`CMD-DeleteEvent`](commands/DeleteEvent.v1.json) | Exclui um evento da família: só este, este e os próximos ou todos. | `delete_event` | RF-TAR-CALENDARIO-003 |
| [`CMD-StartCalendarConnection`](commands/StartCalendarConnection.v1.json) | Começa a conexão com o Google, só leitura e separada do login. Devolve o endereço de autorização. | não exposto | RF-TAR-AGENDA-001, RF-TAR-AGENDA-005 |
| [`CMD-FinishCalendarConnection`](commands/FinishCalendarConnection.v1.json) | Termina a conexão com o código do Google. O serviço troca o código; o app nunca vê os tokens. As agendas começam desligadas. | não exposto | RF-TAR-AGENDA-001, RF-TAR-AGENDA-005 |
| [`CMD-SubscribeCalendarLink`](commands/SubscribeCalendarLink.v1.json) | Traz uma agenda por link iCalendar, ou troca o link de uma que parou. O link é guardado cifrado e não volta em nenhuma resposta. | não exposto | RF-TAR-AGENDA-002, RF-TAR-AGENDA-005 |
| [`CMD-UpdateExternalCalendar`](commands/UpdateExternalCalendar.v1.json) | Liga ou desliga uma agenda conectada e muda nome, dono e detalhe. Passar para "Só ocupado" apaga o texto já guardado. | não exposto | RF-TAR-AGENDA-003 |
| [`CMD-RefreshExternalCalendar`](commands/RefreshExternalCalendar.v1.json) | Pede a atualização das agendas conectadas, no máximo uma vez por minuto. Responde `accepted`: a atualização chega depois. | não exposto | RF-TAR-AGENDA-004 |
| [`CMD-RemoveExternalCalendar`](commands/RemoveExternalCalendar.v1.json) | Tira uma agenda trazida por link e apaga os eventos dela. | não exposto | RF-TAR-AGENDA-006 |
| [`CMD-DisconnectCalendarAccount`](commands/DisconnectCalendarAccount.v1.json) | Desconecta uma conta: revoga o acesso no Google e apaga os eventos trazidos. | não exposto | RF-TAR-AGENDA-006 |
| [`QRY-GetTaskBoard`](queries/GetTaskBoard.v1.json) | Quadro de 1 a 7 dias: tarefas livres e um grupo por membro, com o progresso. As ocorrências vêm na ordem de mostrar. | `list_tasks` | RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-009, RF-TAR-ROTINA-002, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-007 |
| [`QRY-GetTask`](queries/GetTask.v1.json) | Uma tarefa com todos os campos, para ver e editar, e a ocorrência pedida. | `list_tasks` | RF-TAR-QUADRO-007, RF-TAR-LEMBRETE-004 |
| [`QRY-SearchTasks`](queries/SearchTasks.v1.json) | Busca no título e na descrição; cada tarefa aparece uma vez, com a próxima data. | `list_tasks` | RF-TAR-QUADRO-004 |
| [`QRY-ListTaskTemplates`](queries/ListTaskTemplates.v1.json) | Modelos da caixa de tarefas, do mais novo para o mais antigo. | `list_task_templates` | RF-TAR-MODELO-002 |
| [`QRY-GetStars`](queries/GetStars.v1.json) | Saldo de estrelas de cada membro que a pessoa pode ver, na ordem da família e sem ranking. Com `memberId`, também o histórico dele, do mais novo ao mais antigo. | `get_stars` | RF-TAR-ESTRELA-003 |
| [`QRY-ListRewards`](queries/ListRewards.v1.json) | Recompensas da família e os pedidos sem resposta. O dependente recebe só as que valem para ele e os próprios pedidos. | `list_rewards` | RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005 |
| [`QRY-GetHabitProgress`](queries/GetHabitProgress.v1.json) | Um mês de uma rotina de um membro: dias previstos e feitos, sequência e recorde. Calculado na leitura. | `get_habit_progress` | RF-TAR-HABITO-001, RF-TAR-HABITO-002 |
| [`QRY-ListCalendarEntries`](queries/ListCalendarEntries.v1.json) | Eventos da família e das agendas conectadas num período de até 6 semanas; com `includeChores`, também as tarefas domésticas com data. | `list_calendar_events` | RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007 |
| [`QRY-GetEvent`](queries/GetEvent.v1.json) | Um evento com todos os campos. | `list_calendar_events` | RF-TAR-CALENDARIO-001, RF-TAR-LEMBRETE-004 |
| [`QRY-SearchCalendar`](queries/SearchCalendar.v1.json) | Busca no título, no local e nas notas, de 12 meses para trás a 12 para a frente. Evento "Só ocupado" não aparece. | `list_calendar_events` | RF-TAR-CALENDARIO-005 |
| [`QRY-ListCalendarConnections`](queries/ListCalendarConnections.v1.json) | Contas e links conectados pela família, com as agendas, o estado e a última atualização. Só quem conectou pode mudar. | não exposto | RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005 |
| [`EVT-TaskCreated`](events/TaskCreated.v1.json) | Tarefa criada. | não exposto | RF-TAR-ROTINA-001, RF-TAR-CHORE-001 |
| [`EVT-TaskUpdated`](events/TaskUpdated.v1.json) | Tarefa alterada. | não exposto | RF-TAR-QUADRO-007 |
| [`EVT-TaskDeleted`](events/TaskDeleted.v1.json) | Tarefa excluída. | não exposto | RF-TAR-QUADRO-008 |
| [`EVT-TaskOccurrenceCompleted`](events/TaskOccurrenceCompleted.v1.json) | Ocorrência marcada como feita. | não exposto | RF-TAR-QUADRO-005 |
| [`EVT-TaskOccurrenceReopened`](events/TaskOccurrenceReopened.v1.json) | Ocorrência desmarcada. | não exposto | RF-TAR-QUADRO-005 |
| [`EVT-TaskOccurrenceSkipped`](events/TaskOccurrenceSkipped.v1.json) | Ocorrência pulada. | não exposto | RF-TAR-QUADRO-006 |
| [`EVT-TaskOccurrenceUnskipped`](events/TaskOccurrenceUnskipped.v1.json) | Pulo desfeito. | não exposto | RF-TAR-QUADRO-006 |
| [`EVT-TaskOccurrenceClaimed`](events/TaskOccurrenceClaimed.v1.json) | Tarefa livre pega por um membro ou devolvida. | não exposto | RF-TAR-CHORE-005 |
| [`EVT-TaskDayCompleted`](events/TaskDayCompleted.v1.json) | Um membro concluiu todas as tarefas do dia. Uma vez por membro e data. | não exposto | RF-TAR-QUADRO-010 |
| [`EVT-TaskTemplateSaved`](events/TaskTemplateSaved.v1.json) | Modelo da caixa de tarefas criado ou alterado. | não exposto | RF-TAR-MODELO-001 |
| [`EVT-TaskTemplateDeleted`](events/TaskTemplateDeleted.v1.json) | Modelo da caixa de tarefas excluído. | não exposto | RF-TAR-MODELO-003 |
| [`EVT-StarsChanged`](events/StarsChanged.v1.json) | Estrelas de um membro mudaram (sem o motivo). | não exposto | RF-TAR-ESTRELA-002, RF-TAR-ESTRELA-005, RF-TAR-ESTRELA-006 |
| [`EVT-RewardSaved`](events/RewardSaved.v1.json) | Recompensa criada ou alterada. | não exposto | RF-TAR-ESTRELA-004 |
| [`EVT-RewardDeleted`](events/RewardDeleted.v1.json) | Recompensa excluída. | não exposto | RF-TAR-ESTRELA-004 |
| [`EVT-RewardRequested`](events/RewardRequested.v1.json) | Dependente pediu uma recompensa. | não exposto | RF-TAR-ESTRELA-005 |
| [`EVT-RewardRedeemed`](events/RewardRedeemed.v1.json) | Recompensa resgatada. | não exposto | RF-TAR-ESTRELA-005 |
| [`EVT-RewardRequestDeclined`](events/RewardRequestDeclined.v1.json) | Pedido de recompensa recusado. | não exposto | RF-TAR-ESTRELA-005 |
| [`EVT-CalendarEventCreated`](events/CalendarEventCreated.v1.json) | Evento criado. | não exposto | RF-TAR-CALENDARIO-002 |
| [`EVT-CalendarEventUpdated`](events/CalendarEventUpdated.v1.json) | Evento alterado. | não exposto | RF-TAR-CALENDARIO-003 |
| [`EVT-CalendarEventDeleted`](events/CalendarEventDeleted.v1.json) | Evento excluído. | não exposto | RF-TAR-CALENDARIO-003 |
| [`EVT-CalendarAccountConnected`](events/CalendarAccountConnected.v1.json) | Conta de agenda conectada ou reconectada. | não exposto | RF-TAR-AGENDA-001 |
| [`EVT-CalendarAccountDisconnected`](events/CalendarAccountDisconnected.v1.json) | Conta de agenda desconectada. | não exposto | RF-TAR-AGENDA-006 |
| [`EVT-CalendarConnectionBroken`](events/CalendarConnectionBroken.v1.json) | Uma conexão parou de funcionar. | não exposto | RF-TAR-AGENDA-005 |
| [`EVT-ExternalCalendarAdded`](events/ExternalCalendarAdded.v1.json) | Agenda trazida por link. | não exposto | RF-TAR-AGENDA-002 |
| [`EVT-ExternalCalendarUpdated`](events/ExternalCalendarUpdated.v1.json) | Escolhas de uma agenda conectada mudaram. | não exposto | RF-TAR-AGENDA-003 |
| [`EVT-ExternalCalendarRemoved`](events/ExternalCalendarRemoved.v1.json) | Agenda por link retirada. | não exposto | RF-TAR-AGENDA-006 |
| [`EVT-ExternalCalendarSynced`](events/ExternalCalendarSynced.v1.json) | Agenda conectada atualizada (só contagens). | não exposto | RF-TAR-AGENDA-004 |
| [`EVT-ReminderScheduled`](events/ReminderScheduled.v1.json) | Pedido de lembrete. Com o mesmo id, substitui o anterior. O título vai cifrado (RNF-PRIV-019). | não exposto | RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003 |
| [`EVT-ReminderCancelled`](events/ReminderCancelled.v1.json) | Lembrete cancelado. | não exposto | RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003 |
