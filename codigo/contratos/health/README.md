---
id: CODIGO-CONTRATOS-HEALTH
status: proposto
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md, ADR-0018]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-23
---

# contratos/health

JSON Schema (draft 2020-12) dos commands, queries e eventos do `servico-saude` (slug `health`, rotas `/api/health/v1/...`). Casa legível: [`catalogo-saude-exercicios.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md); divergência entre os dois é defeito.

- **Commands** (`commands/<Nome>.v1.json`): schema do corpo do `POST`, com `additionalProperties: false`. `x-contract` traz rota, autorização, eventos e requisitos; `x-assistant` traz `exposed`, `tool`, `confirmation` e `description`. Quando o command devolve dados (ex.: o resumo do treino), o schema do `result` de `CommandAccepted` fica em `x-result`, com `additionalProperties: false`: o serviço devolve exatamente esses campos, e command sem `x-result` não devolve `result` (os testes do `command-side` validam cada resposta contra o schema). Command que cria um agregado declara `x-contract.aggregateId` (o id criado, ex.: `goalId` em `CreateGoal`): o `aggregateId` de `CommandAccepted` vem sempre, inclusive na repetição idempotente, e o cliente abre o item novo com ele (DEC-050).
- **Queries** (`queries/<Nome>.v1.json`): `params` (query string) e `result` (corpo da resposta).
- **Eventos** (`events/<Nome>.v1.json`): schema do campo `data` do envelope CloudEvents 1.0 (`type` = `mfp.health.<Nome>.v1`), sem valores de medidas, cargas nem notas.
- **Transporte:** toda chamada a `/api/health` (commands e queries) leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho (ex.: `America/Sao_Paulo`). O serviço calcula nesse fuso o "hoje" (AAAA-MM-DD) das checagens de data futura, do registro inicial do objetivo e do prazo, o dia da semana e a hora local do `PlanDay.time` (próximo treino). Sem o cabeçalho, vale `America/Sao_Paulo`; fuso inválido responde 400 com `code` `invalid-time-zone` (DEC-120).
- Validação: os 74 schemas compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`), o mesmo validador do `@mfp/service-kit`.

| Contrato | O que faz | Ferramenta do assistente | Requisitos |
|---|---|---|---|
| [`QRY-ListWorkouts`](queries/ListWorkouts.v1.json) | Treinos do membro, com a duração estimada e a sessão mais recente. | list_workouts | RF-SAU-TREINO-001, RF-SAU-TREINO-008 |
| [`QRY-GetWorkout`](queries/GetWorkout.v1.json) | Treino com exercícios, séries, alvos, descansos e supersets. | get_workout | RF-SAU-TREINO-002, RF-SAU-TREINO-011, RF-SAU-TREINO-015 |
| [`CMD-CreateWorkout`](commands/CreateWorkout.v1.json) | Cria um treino do membro (ao menos um exercício da biblioteca). | create_workout | RF-SAU-TREINO-003, RF-SAU-TREINO-008, RF-SAU-TREINO-011, RF-SAU-TREINO-013, RF-SAU-TREINO-015 |
| [`CMD-UpdateWorkout`](commands/UpdateWorkout.v1.json) | Substitui nome, duração e a lista ordenada de exercícios do treino (alvos, reordenar, superset, trocar, descanso). Não altera sessões registradas. | update_workout | RF-SAU-TREINO-004, RF-SAU-TREINO-008, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-EXECUCAO-008 |
| [`CMD-DeleteWorkout`](commands/DeleteWorkout.v1.json) | Exclui o treino, tira-o do plano e mantém as sessões registradas. | delete_workout | RF-SAU-TREINO-005 |
| [`CMD-SetWorkoutPlan`](commands/SetWorkoutPlan.v1.json) | Cria ou altera o plano de treino do membro e o torna o plano ativo (no máximo um ativo; os outros ficam inativos e podem ser reativados com `planId`). | set_workout_plan | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| [`QRY-GetWorkoutPlan`](queries/GetWorkoutPlan.v1.json) | Plano ativo do membro, com o próximo treino; e os planos inativos. | get_workout_plan | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| [`QRY-ListWorkoutPlans`](queries/ListWorkoutPlans.v1.json) | Tela de planos de treino: o plano ativo do membro, os planos guardados da família que quem pergunta pode ver e os treinos livres do membro. | list_workout_plans | RF-SAU-TREINO-018 |
| [`CMD-RemoveWorkoutFromPlan`](commands/RemoveWorkoutFromPlan.v1.json) | Tira um treino do plano sem excluí-lo (posição do ciclo ou dia da semana); o treino vira livre, com as sessões. | remove_workout_from_plan | RF-SAU-TREINO-017 |
| [`CMD-ArchiveWorkoutPlan`](commands/ArchiveWorkoutPlan.v1.json) | Guarda o plano ativo; os treinos dele ficam livres. | archive_workout_plan | RF-SAU-TREINO-018 |
| [`CMD-ChooseWorkoutPlan`](commands/ChooseWorkoutPlan.v1.json) | Escolhe um plano guardado como o ativo: o próprio volta; o de outro membro vira cópia independente. | choose_workout_plan | RF-SAU-TREINO-018 |
| [`CMD-DeleteWorkoutPlan`](commands/DeleteWorkoutPlan.v1.json) | Exclui um plano guardado; os treinos dele ficam livres. | delete_workout_plan | RF-SAU-TREINO-018 |
| [`QRY-GetTrainingDefaults`](queries/GetTrainingDefaults.v1.json) | Padrões de série do membro (séries, repetições, tempo e descanso de um exercício novo); sem preferência, os do app. | get_training_defaults | RF-SAU-TREINO-019 |
| [`CMD-SetTrainingDefaults`](commands/SetTrainingDefaults.v1.json) | Define os quatro padrões de série do membro; não muda os exercícios que já estão nos treinos. | set_training_defaults | RF-SAU-TREINO-019 |
| [`CMD-LogWorkoutSession`](commands/LogWorkoutSession.v1.json) | Registro rápido de uma sessão feita (sem execução guiada); séries opcionais. | log_workout_session | RF-SAU-TREINO-007 |
| [`CMD-UpdateWorkoutSession`](commands/UpdateWorkoutSession.v1.json) | Corrige uma sessão salva (data, duração, séries, notas); recalcula recordes. | não exposto | RF-SAU-TREINO-007, RF-SAU-EXERCICIO-006 |
| [`CMD-DeleteWorkoutSession`](commands/DeleteWorkoutSession.v1.json) | Exclui uma sessão salva; recalcula recordes. | não exposto | RF-SAU-TREINO-007, RF-SAU-EXERCICIO-006 |
| [`CMD-CopyWorkout`](commands/CopyWorkout.v1.json) | Copia um treino ou o plano (com os treinos dele) para outro membro, como cópia independente; para dependente, cargas em branco. | copy_workout | RF-SAU-TREINO-016 |
| [`EVT-WorkoutCreated`](events/WorkoutCreated.v1.json) | Treino criado (inclui cópia). | não exposto | RF-SAU-TREINO-003, RF-SAU-TREINO-016 |
| [`EVT-WorkoutUpdated`](events/WorkoutUpdated.v1.json) | Treino alterado. | não exposto | RF-SAU-TREINO-004 |
| [`EVT-WorkoutDeleted`](events/WorkoutDeleted.v1.json) | Treino excluído (sai do plano; sessões ficam). | não exposto | RF-SAU-TREINO-005 |
| [`EVT-WorkoutPlanSet`](events/WorkoutPlanSet.v1.json) | Plano criado, alterado ou reativado (passa a ser o ativo). | não exposto | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| [`EVT-WorkoutPlanArchived`](events/WorkoutPlanArchived.v1.json) | Plano ativo guardado; os treinos dele ficam livres. | não exposto | RF-SAU-TREINO-018 |
| [`EVT-WorkoutPlanDeleted`](events/WorkoutPlanDeleted.v1.json) | Plano guardado excluído; os treinos dele ficam livres. | não exposto | RF-SAU-TREINO-018 |
| [`EVT-TrainingDefaultsSet`](events/TrainingDefaultsSet.v1.json) | Padrões de série do membro alterados. | não exposto | RF-SAU-TREINO-019 |
| [`EVT-WorkoutCopied`](events/WorkoutCopied.v1.json) | Treino ou plano copiado para outro membro. | não exposto | RF-SAU-TREINO-016 |
| [`EVT-WorkoutSessionCompleted`](events/WorkoutSessionCompleted.v1.json) | Sessão salva (registro rápido ou execução guiada); faz o plano avançar e atualiza histórico e recordes. | não exposto | RF-SAU-TREINO-007, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008 |
| [`EVT-WorkoutSessionUpdated`](events/WorkoutSessionUpdated.v1.json) | Sessão salva corrigida. | não exposto | RF-SAU-TREINO-007 |
| [`EVT-WorkoutSessionDeleted`](events/WorkoutSessionDeleted.v1.json) | Sessão salva excluída. | não exposto | RF-SAU-TREINO-007 |
| [`QRY-SearchExercises`](queries/SearchExercises.v1.json) | Busca na biblioteca (base e personalizados da família) por nome e sinônimos, com filtros. | search_exercises | RF-SAU-EXERCICIO-001, RF-SAU-TREINO-014 |
| [`QRY-GetExercise`](queries/GetExercise.v1.json) | Exercício com músculos, equipamento, tipo de registro, passos e o vídeo da família. | get_exercise | RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-007 |
| [`CMD-CreateCustomExercise`](commands/CreateCustomExercise.v1.json) | Cria um exercício personalizado da família (inclusive "Duplicar como personalizado"). | create_custom_exercise | RF-SAU-EXERCICIO-003 |
| [`CMD-UpdateCustomExercise`](commands/UpdateCustomExercise.v1.json) | Altera um exercício personalizado da família. | update_custom_exercise | RF-SAU-EXERCICIO-004 |
| [`CMD-DeleteCustomExercise`](commands/DeleteCustomExercise.v1.json) | Exclui um exercício personalizado: sai dos treinos; sessões e recordes ficam com o nome da época. | delete_custom_exercise | RF-SAU-EXERCICIO-004 |
| [`CMD-SetExerciseVideo`](commands/SetExerciseVideo.v1.json) | Guarda, troca ou tira o link do YouTube da família num exercício, da base ou da família. | set_exercise_video | RF-SAU-EXERCICIO-007 |
| [`EVT-CustomExerciseCreated`](events/CustomExerciseCreated.v1.json) | Personalizado criado. | não exposto | RF-SAU-EXERCICIO-003 |
| [`EVT-CustomExerciseUpdated`](events/CustomExerciseUpdated.v1.json) | Personalizado alterado. | não exposto | RF-SAU-EXERCICIO-004 |
| [`EVT-CustomExerciseDeleted`](events/CustomExerciseDeleted.v1.json) | Personalizado excluído. | não exposto | RF-SAU-EXERCICIO-004 |
| [`EVT-ExerciseVideoSet`](events/ExerciseVideoSet.v1.json) | Vídeo da família guardado, trocado ou tirado de um exercício; o link não vai no evento. | não exposto | RF-SAU-EXERCICIO-007 |
| [`QRY-GetExerciseHistory`](queries/GetExerciseHistory.v1.json) | Sessões do exercício para o membro, com 1RM estimado e volume; inclui a nota da última vez. | get_exercise_history | RF-SAU-EXERCICIO-005, RF-SAU-EXECUCAO-009 |
| [`QRY-ListPersonalRecords`](queries/ListPersonalRecords.v1.json) | Recordes pessoais do membro (por exercício ou todos; ou só os de uma sessão). | list_personal_records | RF-SAU-EXERCICIO-006, RF-SAU-EXECUCAO-007 |
| [`CMD-StartWorkoutSession`](commands/StartWorkoutSession.v1.json) | Abre a sessão guiada do membro (do próximo dia do plano, de um treino ou livre), com a cópia do treino. | start_workout_session | RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-010 |
| [`QRY-GetActiveWorkoutSession`](queries/GetActiveWorkoutSession.v1.json) | Sessão em andamento do membro guardada no serviço (web-app e assistente), para retomar. | get_active_workout_session | RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-009 |
| [`CMD-LogWorkoutSet`](commands/LogWorkoutSet.v1.json) | Registra ou corrige uma série da sessão em andamento guardada no serviço. | log_workout_set | RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003 |
| [`CMD-UpdateWorkoutSessionDraft`](commands/UpdateWorkoutSessionDraft.v1.json) | Substitui o rascunho da sessão em andamento (exercícios trocados, adicionados, pulados ou reordenados; séries; notas). Usado pelo web-app a cada mudança. | não exposto | RF-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-005, RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-009 |
| [`CMD-FinishWorkoutSession`](commands/FinishWorkoutSession.v1.json) | Salva a sessão guiada (idempotente por sessão: retomada e envio sem rede não duplicam) e, se pedido, atualiza o treino ou cria um treino novo. | finish_workout_session | RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010 |
| [`CMD-UpdateWorkoutFromSession`](commands/UpdateWorkoutFromSession.v1.json) | Leva para o treino as mudanças de uma sessão já salva, ou cria um treino novo a partir de uma sessão livre. | não exposto | RF-SAU-EXECUCAO-017 |
| [`CMD-DiscardWorkoutSession`](commands/DiscardWorkoutSession.v1.json) | Descarta a sessão em andamento (nada fica). | discard_workout_session | RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009 |
| [`EVT-WorkoutSessionStarted`](events/WorkoutSessionStarted.v1.json) | Sessão guiada aberta no serviço. | não exposto | RF-SAU-EXECUCAO-001 |
| [`EVT-WorkoutSessionDiscarded`](events/WorkoutSessionDiscarded.v1.json) | Sessão em andamento descartada. | não exposto | RF-SAU-EXECUCAO-008 |
| [`QRY-GetWorkoutSessionSummary`](queries/GetWorkoutSessionSummary.v1.json) | Resumo de uma sessão salva: duração, volume, séries, recordes e mapa muscular. | não exposto | RF-SAU-EXECUCAO-007 |
| [`QRY-ListGoals`](queries/ListGoals.v1.json) | Objetivos do membro por estado, com o andamento. | list_goals | RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-007 |
| [`QRY-GetGoal`](queries/GetGoal.v1.json) | Objetivo com andamento, prazo e os últimos registros. | get_goal | RF-SAU-OBJETIVO-003 |
| [`CMD-CreateGoal`](commands/CreateGoal.v1.json) | Cria um objetivo (peso, medida do catálogo ou desempenho); o valor inicial vira o primeiro registro. | create_goal | RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-007 |
| [`CMD-UpdateGoal`](commands/UpdateGoal.v1.json) | Altera título, alvo ou prazo, ou o estado (concluir, arquivar, reativar). Não altera o valor inicial. | update_goal | RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005 |
| [`CMD-DeleteGoal`](commands/DeleteGoal.v1.json) | Exclui o objetivo e todos os registros dele (irreversível). | delete_goal | RF-SAU-OBJETIVO-006 |
| [`EVT-GoalCreated`](events/GoalCreated.v1.json) | Objetivo criado. | não exposto | RF-SAU-OBJETIVO-002 |
| [`EVT-GoalUpdated`](events/GoalUpdated.v1.json) | Objetivo alterado ou mudou de estado. | não exposto | RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005 |
| [`EVT-GoalDeleted`](events/GoalDeleted.v1.json) | Objetivo e registros excluídos. | não exposto | RF-SAU-OBJETIVO-006 |
| [`CMD-RecordProgress`](commands/RecordProgress.v1.json) | Registra um valor de uma medida (com ou sem objetivo); conta para os objetivos ativos da medida. | record_progress | RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006 |
| [`QRY-GetProgressHistory`](queries/GetProgressHistory.v1.json) | Registros de uma medida ou de um objetivo, por data, para o histórico e o gráfico (padrão: últimos 2 meses). | get_progress_history | RF-SAU-PROGRESSO-002 |
| [`CMD-UpdateProgressEntry`](commands/UpdateProgressEntry.v1.json) | Corrige valor, data ou nota de um registro; guarda quem editou. | update_progress_entry | RF-SAU-PROGRESSO-003 |
| [`CMD-DeleteProgressEntry`](commands/DeleteProgressEntry.v1.json) | Exclui um registro (não o inicial de um objetivo). | delete_progress_entry | RF-SAU-PROGRESSO-004 |
| [`CMD-RecordBodyAssessment`](commands/RecordBodyAssessment.v1.json) | Registra uma avaliação corporal (livre ou por protocolo do ART-MEDIDAS): cada medida vira um registro; em 3 ou 7 dobras de adulto, registra também a gordura estimada, com sexo e data de nascimento de `estimateInputs` (gravados no perfil de saúde) ou do perfil; se faltarem, salva sem estimativa e responde `missingProfile`. | record_body_assessment | RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008 |
| [`QRY-GetHealthProfile`](queries/GetHealthProfile.v1.json) | Perfil de saúde do membro adulto (sexo, data de nascimento, altura, nível de atividade, gasto em repouso; null no que não foi informado). Dependente: 422 `dependent-no-health-profile`. | não exposto | RF-SAU-PROGRESSO-008 |
| [`QRY-GetHomeHealthSummary`](queries/GetHomeHealthSummary.v1.json) | Saúde do Início: treino de hoje, treinos feitos e dias cumpridos no período, objetivo em destaque de cada membro que o usuário pode ver, e os passos do guia. Aprovada na rodada r11 do módulo 07 (INI-P-20). | não exposto | RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-010, RF-INI-PASSOS-004 |
| [`CMD-UpdateHealthProfile`](commands/UpdateHealthProfile.v1.json) | Altera o perfil de saúde do membro adulto: campo ausente não muda, `null` apaga; data de nascimento até hoje no fuso do cliente. | não exposto | RF-SAU-PROGRESSO-008 |
| [`EVT-HealthProfileUpdated`](events/HealthProfileUpdated.v1.json) | Perfil de saúde alterado (também pela avaliação de dobras); sem valores. | não exposto | RF-SAU-PROGRESSO-008 |
| [`QRY-ListBodyAssessments`](queries/ListBodyAssessments.v1.json) | Avaliações corporais do membro, da mais recente para a mais antiga: data, protocolo, quantas medidas e a gordura estimada, quando houver (tela Medidas; DEC-050). | não exposto | RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008 |
| [`CMD-DeleteBodyAssessment`](commands/DeleteBodyAssessment.v1.json) | Exclui a avaliação e os registros dela. | não exposto | RF-SAU-PROGRESSO-007 |
| [`EVT-ProgressRecorded`](events/ProgressRecorded.v1.json) | Registro de progresso criado (manual, de avaliação, estimado ou inicial de objetivo). | não exposto | RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-007, RF-SAU-OBJETIVO-002 |
| [`EVT-ProgressEntryUpdated`](events/ProgressEntryUpdated.v1.json) | Registro corrigido. | não exposto | RF-SAU-PROGRESSO-003 |
| [`EVT-ProgressEntryDeleted`](events/ProgressEntryDeleted.v1.json) | Registro excluído. | não exposto | RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-007 |
| [`EVT-BodyAssessmentRecorded`](events/BodyAssessmentRecorded.v1.json) | Avaliação corporal registrada. | não exposto | RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008 |
| [`EVT-BodyAssessmentDeleted`](events/BodyAssessmentDeleted.v1.json) | Avaliação e registros excluídos. | não exposto | RF-SAU-PROGRESSO-007 |
