---
id: ARQ-CATALOGO-SAUDE
status: proposto
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas, 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios, 01-requisitos-funcionais/_artefatos/catalogo-de-medidas, 05-design/telas/saude-e-exercicios.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos, ADR-0038, ADR-0039, ADR-0040]
afeta: [servico-saude, api-agente, web-app, app-android, app-ios]
atualizado: 2026-12-23
---

# Catálogo — `servico-saude`

Commands, queries e eventos do módulo `01-requisitos-funcionais/03-saude-e-exercicios` (aprovado em 2026-12-10, revisão r03): treinos, plano, exercícios, execução guiada, objetivos e progresso. Autorização e confirmação seguem as regras de negócio do módulo (nível superior). A coluna "Ferramenta" liga o contrato ao catálogo de ferramentas do assistente (`01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`, seção 03), onde fica o nível de confirmação.

Convenções (envelope, versionamento, idempotência): [`README.md`](README.md). Slug do serviço no path: `/api/health/v1/...` (colisão com a verificação `GET /api/health`: pergunta 3 do [`README.md`](README.md#perguntas-em-aberto)).

Schemas executáveis (JSON Schema 2020-12): [`codigo/contratos/health/`](../../../codigo/contratos/health/README.md). Divergência entre esta tabela e o schema é defeito.

## Regras comuns

- **Sujeitos** (nomes do [catálogo de identidade e família](catalogo-identidade-familia.md#sujeitos-usados-nas-colunas-de-autorização)): `self`; **outro adulto da família**, que vê e altera treinos, objetivos e progresso de outro adulto, sem delegação, com o autor registrado (`RN-SAU-TREINO-002`, `RN-SAU-TREINO-008`); `guardian` (dependente); `dependent` com conta (só o próprio, com as exceções de cada linha).
- **Fuso do cliente (DEC-120):** toda chamada leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; o serviço calcula nesse fuso o "hoje" (data futura, registro inicial e prazo do objetivo), o dia da semana e a hora local do `PlanDay.time` (próximo treino). Sem o cabeçalho, `America/Sao_Paulo`; fuso inválido → 400 `invalid-time-zone`.
- **Perfil de saúde (`RN-SAU-PROGRESSO-011`, DEC-121):** por membro adulto, todos os campos opcionais (`sex`, `birthDate`, `heightCm`, `activityLevel`, `restingEnergyKcal`); dependente não tem perfil (422 `dependent-no-health-profile`). Quem lê e altera é quem lê e altera os dados de saúde do membro; sai com os demais dados do membro quando ele sai da família.
- **Unidades:** os valores trafegam em SI (kg, cm, mm, %, m, s); a conversão para imperial é só na apresentação (PQ-147).
- **Bibliotecas nos requisitos:** `exerciseId` é o id do catálogo base [`ART-EXERCICIOS`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/README.md) ou o ULID de um personalizado; `measureId` e `protocolId` vêm de [`ART-MEDIDAS`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas/README.md). O serviço carrega os dois catálogos da versão publicada.
- **Idempotência por id do cliente:** `sessionId` (sessão) e `assessmentId` (avaliação) são ULIDs gerados no aparelho; repetir o envio devolve o mesmo resultado (`RN-SAU-EXECUCAO-010`), além do `Idempotency-Key` de todo command.
- **Sessão guiada (ADR-0038):** nos apps mobile, a sessão em andamento vive no aparelho e chega ao serviço de uma vez, por `CMD-FinishWorkoutSession`. No web-app e no assistente, a sessão é aberta no serviço (`CMD-StartWorkoutSession`) e cada mudança é enviada (`CMD-LogWorkoutSet`, `CMD-UpdateWorkoutSessionDraft`); a retomada lê `QRY-GetActiveWorkoutSession`. O timer de descanso não tem contrato (fica no aparelho; ADR-0039).
- **Pausa do treino (`RN-SAU-EXECUCAO-014`):** `pausedSeconds` é o tempo em pausa já encerrado e `pausedAt` o início da pausa em curso (`null` com o treino correndo). O rascunho os guarda, `QRY-GetActiveWorkoutSession` os devolve e `CMD-FinishWorkoutSession` desconta da duração; os campos são opcionais, e um app sem a pausa continua aceito. `CMD-LogWorkoutSet` retoma o treino em pausa.
- **Carga:** `loadKg` aceita duas casas decimais (`RN-SAU-EXECUCAO-004`, DEC-525).
- **Privacidade:** eventos não levam valores de medidas, cargas nem notas, só referências (`RNF-PRIV-004`, `RNF-PRIV-008`). A exceção é o que a meta sugerida da alimentação usa, só de adultos (DEC-744): o peso corporal (`bodyWeightKg`), o alvo do objetivo de peso (`targetBodyWeightKg`) e os valores do perfil de saúde, que o `servico-alimentacao` guarda numa cópia mínima. Dados do serviço são excluídos ao consumir `EVT-MemberRemoved`, `EVT-MemberLeft`, `EVT-FamilyDeleted` e `EVT-UserAccountDeleted`; em `EVT-DependentConvertedToAdult`, o responsável perde o acesso aos dados do membro (catálogo de identidade e família).
- **Agregado criado (DEC-050):** todo command que cria um agregado responde `CommandAccepted` com `aggregateId` obrigatório, o id criado: `CMD-CreateGoal` → `goalId`, `CMD-CreateWorkout` → `workoutId`, `CMD-CreateCustomExercise` → `exerciseId`, `CMD-SetWorkoutPlan` → `planId`, `CMD-CopyWorkout` → o plano copiado (escopo `plan`) ou o treino copiado (escopo `workout`), `CMD-ChooseWorkoutPlan` → o plano que ficou ativo (o próprio ou a cópia), `CMD-LogWorkoutSession`/`CMD-StartWorkoutSession`/`CMD-FinishWorkoutSession` → `sessionId`, `CMD-RecordProgress` → `entryId`, `CMD-RecordBodyAssessment` → `assessmentId`. O schema declara em `x-contract.aggregateId`.
- **Resposta dos commands (`x-result`):** o `result` de `CommandAccepted` tem exatamente os campos do `x-result` do schema (`additionalProperties: false`); command sem `x-result` responde só `commandId`, `status` e, quando cria um agregado, `aggregateId`. O contrato é a fonte: os testes do serviço validam cada resposta contra ele. Trazem `result`:
  - `CMD-ChooseWorkoutPlan`: `planId` (o plano ativo depois da escolha) e `copied` (`true` quando era de outro membro).
  - `CMD-CreateGoal`: `goalId`, `initialEntryId`, `status`; `CMD-UpdateGoal`: `status` e `targetReached` (o alvo atingido oferece concluir, `RN-SAU-OBJETIVO-005`).
  - `CMD-RecordProgress`: `entryId`, `goalIds`, `reachedGoalIds`, `suggestCreateGoal`; `CMD-UpdateProgressEntry`: `reachedGoalIds`; `CMD-RecordBodyAssessment`: `entryIds`, `estimatedBodyFatPercent` (null sem estimativa), `reachedGoalIds` e `missingProfile` (dados do perfil de saúde que faltaram para estimar, vazio nos demais casos), iguais no reenvio do mesmo `assessmentId`.
  - `CMD-CopyWorkout`: `workoutIds` e `planId`.
  - `CMD-StartWorkoutSession`: `sessionId`, `revision` e os exercícios no formato de `QRY-GetActiveWorkoutSession`; `CMD-LogWorkoutSet`: `revision` (a base do próximo `CMD-UpdateWorkoutSessionDraft`) e `restSeconds` (o descanso a cronometrar).
  - `CMD-FinishWorkoutSession`: o resumo da sessão salva, com o mesmo cálculo de `QRY-GetWorkoutSessionSummary` (`durationMinutes`, `setCount`, `volumeKg`, `musclesPrimary`, `musclesSecondary`, `records`), mais `nextWorkoutId` (próximo treino do plano ativo, `RN-SAU-EXECUCAO-008`) e `createdWorkoutId` (treino criado com `saveAsNewWorkoutName`). O nome do exercício nos recordes segue o `Accept-Language` do pedido.
- **Instantes (DEC-050):** `createdAt`, `editedAt` e `statusChangedAt` são instantes UTC em ISO 8601 (`2026-12-01T07:42:00.000Z`); a `date` do registro continua sendo a data local da medida. Editar um registro não muda `createdAt` nem o autor (`RN-SAU-PROGRESSO-006`); `statusChangedAt` de um objetivo só muda quando o estado muda (concluir, arquivar, reativar) e, até lá, é igual a `createdAt`.
- **Confirmação condicional:** `CMD-FinishWorkoutSession` (simples quando há séries por fazer) e `CMD-DeleteGoal` (simples só com o registro inicial; reforçada com outros registros).

## Commands

| ID | Quem pode | Entrada principal | Eventos | Ferramenta do assistente | Confirmação | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-CreateWorkout` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `name`, `estimatedMinutes?`, `exercises`, `placement?` (lugar no plano ativo) | `EVT-WorkoutCreated`, `EVT-WorkoutPlanSet` (com `placement`) | `create_workout` | nenhuma | RF-SAU-TREINO-003, RF-SAU-TREINO-008, RF-SAU-TREINO-011, RF-SAU-TREINO-013, RF-SAU-TREINO-015 |
| `CMD-UpdateWorkout` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `workoutId`, `name`, `estimatedMinutes?`, `exercises` | `EVT-WorkoutUpdated` | `update_workout` | nenhuma | RF-SAU-TREINO-004, RF-SAU-TREINO-008, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-EXECUCAO-008 |
| `CMD-DeleteWorkout` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `workoutId` | `EVT-WorkoutDeleted` | `delete_workout` | simples | RF-SAU-TREINO-005 |
| `CMD-SetWorkoutPlan` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `planId?`, `plan` | `EVT-WorkoutPlanSet` | `set_workout_plan` | nenhuma | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| `CMD-RemoveWorkoutFromPlan` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `planId`, `position?` (ciclo), `weekday?` (semanal) | `EVT-WorkoutPlanSet` | `remove_workout_from_plan` | simples | RF-SAU-TREINO-017 |
| `CMD-ArchiveWorkoutPlan` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `planId` | `EVT-WorkoutPlanArchived` | `archive_workout_plan` | simples | RF-SAU-TREINO-018 |
| `CMD-ChooseWorkoutPlan` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio); o plano de outro membro também exige poder ver esse membro (RN-SAU-TREINO-016) | `memberId`, `planId` | `EVT-WorkoutPlanSet` ou `EVT-WorkoutCopied`, `EVT-WorkoutCreated` | `choose_workout_plan` | simples | RF-SAU-TREINO-018 |
| `CMD-DeleteWorkoutPlan` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `planId` (só plano guardado; ativo → 409 `plan-active`) | `EVT-WorkoutPlanDeleted` | `delete_workout_plan` | simples | RF-SAU-TREINO-018 |
| `CMD-SetTrainingDefaults` | self; guardian (dependente, com ou sem conta). Outro adulto e o dependente com conta só leem (RN-SAU-TREINO-019) | `memberId`, `sets`, `reps`, `durationSeconds`, `restSeconds` (os quatro, sempre juntos) | `EVT-TrainingDefaultsSet` | `set_training_defaults` | nenhuma | RF-SAU-TREINO-019 |
| `CMD-LogWorkoutSession` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `sessionId`, `workoutId`, `performedAt`, `durationMinutes?`, `exercises?`, `note?` | `EVT-WorkoutSessionCompleted` | `log_workout_session` | nenhuma | RF-SAU-TREINO-007 |
| `CMD-UpdateWorkoutSession` | self; outro adulto da família; guardian (dependente). Dependente com conta corrige as próprias | `sessionId`, `performedAt?`, `durationMinutes?`, `exercises?`, `note?` | `EVT-WorkoutSessionUpdated` | não exposto | nenhuma | RF-SAU-TREINO-007, RF-SAU-EXERCICIO-006 |
| `CMD-DeleteWorkoutSession` | self; outro adulto da família; guardian (dependente). Dependente não exclui sessões salvas (RN-SAU-EXECUCAO-011) | `sessionId` | `EVT-WorkoutSessionDeleted` | não exposto | simples | RF-SAU-TREINO-007, RF-SAU-EXERCICIO-006 |
| `CMD-CopyWorkout` | quem pode alterar o membro de origem e o de destino (RN-SAU-TREINO-016) | `scope`, `sourceId`, `targetMemberId` | `EVT-WorkoutCopied`, `EVT-WorkoutCreated`, `EVT-WorkoutPlanSet` | `copy_workout` | simples | RF-SAU-TREINO-016 |
| `CMD-CreateCustomExercise` | adulto da família; dependent com conta | `name`, `primaryMuscles`, `secondaryMuscles`, `equipment`, `logType`, `duplicatedFrom?` | `EVT-CustomExerciseCreated` | `create_custom_exercise` | nenhuma | RF-SAU-EXERCICIO-003 |
| `CMD-UpdateCustomExercise` | adulto da família; dependent com conta (os que criou) | `exerciseId`, `name?`, `primaryMuscles?`, `secondaryMuscles?`, `equipment?`, `logType?` | `EVT-CustomExerciseUpdated` | `update_custom_exercise` | nenhuma | RF-SAU-EXERCICIO-004 |
| `CMD-DeleteCustomExercise` | adulto da família; dependent com conta (os que criou) | `exerciseId` | `EVT-CustomExerciseDeleted` | `delete_custom_exercise` | simples | RF-SAU-EXERCICIO-004 |
| `CMD-StartWorkoutSession` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `sessionId`, `workoutId`, `startedAt?` | `EVT-WorkoutSessionStarted` | `start_workout_session` | nenhuma | RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-010 |
| `CMD-LogWorkoutSet` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `sessionId`, `exerciseIndex`, `setIndex`, `reps?`, `durationSeconds?`, `distanceMeters?`, `loadKg?`, `completedAt?` | — (rascunho da sessão) | `log_workout_set` | nenhuma | RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003 |
| `CMD-UpdateWorkoutSessionDraft` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `sessionId`, `revision`, `exercises`, `note?`, `pausedSeconds?`, `pausedAt?` | — (rascunho da sessão) | não exposto | nenhuma | RF-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-005, RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-009 |
| `CMD-FinishWorkoutSession` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `sessionId`, `workoutId`, `startedAt`, `finishedAt`, `pausedSeconds?`, `exercises`, `note?`, `updateWorkout?`, `useTodayLoadsAsTargets?`, `saveAsNewWorkoutName?`, `recordedBy?` | `EVT-WorkoutSessionCompleted`, `EVT-WorkoutUpdated`, `EVT-WorkoutCreated` | `finish_workout_session` | condicional | RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010 |
| `CMD-DiscardWorkoutSession` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | `sessionId` | `EVT-WorkoutSessionDiscarded` | `discard_workout_session` | simples | RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009 |
| `CMD-CreateGoal` | self; outro adulto da família; guardian (dependente); dependent com conta (os próprios) | `memberId`, `type`, `measureId?`, `performanceName?`, `unit`, `title?`, `initialValue`, `targetValue`, `deadline?` | `EVT-GoalCreated`, `EVT-ProgressRecorded` | `create_goal` | nenhuma | RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-007 |
| `CMD-UpdateGoal` | self; outro adulto da família; guardian (dependente); dependent com conta (os próprios) | `goalId`, `title?`, `targetValue?`, `deadline?`, `status?` | `EVT-GoalUpdated` | `update_goal` | nenhuma | RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005 |
| `CMD-DeleteGoal` | self; outro adulto da família; guardian (dependente) | `goalId` | `EVT-GoalDeleted` | `delete_goal` | condicional | RF-SAU-OBJETIVO-006 |
| `CMD-RecordProgress` | self; outro adulto da família; guardian (dependente); dependent com conta (o próprio) | `memberId`, `measureId?`, `performanceName?`, `unit?`, `value`, `date?`, `note?` | `EVT-ProgressRecorded` | `record_progress` | nenhuma | RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006 |
| `CMD-UpdateProgressEntry` | self; outro adulto da família; guardian (dependente). Dependente com conta não edita | `entryId`, `value?`, `date?`, `note?` | `EVT-ProgressEntryUpdated` | `update_progress_entry` | nenhuma | RF-SAU-PROGRESSO-003 |
| `CMD-DeleteProgressEntry` | self; outro adulto da família; guardian (dependente). Dependente com conta não exclui | `entryId` | `EVT-ProgressEntryDeleted` | `delete_progress_entry` | simples | RF-SAU-PROGRESSO-004 |
| `CMD-RecordBodyAssessment` | self; outro adulto da família; guardian (dependente); dependent com conta (o próprio) | `memberId`, `assessmentId`, `protocolId`, `date`, `measures`, `estimateInputs?` (`sex`, `birthDate`: gravados no perfil de saúde; idade na data da avaliação de 18 anos ou mais, senão 422 `estimate-adult-only`; sem eles, usa o perfil), `note?` | `EVT-BodyAssessmentRecorded`, `EVT-ProgressRecorded`, `EVT-HealthProfileUpdated` | `record_body_assessment` | simples | RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008 |
| `CMD-DeleteBodyAssessment` | self; outro adulto da família; guardian (dependente). Dependente com conta não exclui | `assessmentId` | `EVT-BodyAssessmentDeleted`, `EVT-ProgressEntryDeleted` | não exposto | simples | RF-SAU-PROGRESSO-007 |
| `CMD-UpdateHealthProfile` | self; outro adulto ativo da família (DIV-015). Dependente não tem perfil | `memberId`, `sex?`, `birthDate?`, `heightCm?`, `activityLevel?`, `restingEnergyKcal?` (ausente não muda; `null` apaga; `birthDate` até hoje no fuso do cliente) | `EVT-HealthProfileUpdated` | não exposto | nenhuma | RF-SAU-PROGRESSO-008 |

## Queries

| ID | Quem pode | Retorna | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|
| `QRY-ListWorkouts` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Treinos do membro, com a duração estimada e a sessão mais recente. | `list_workouts` | RF-SAU-TREINO-001, RF-SAU-TREINO-008 |
| `QRY-GetWorkout` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Treino com exercícios, séries, alvos, descansos e supersets. | `get_workout` | RF-SAU-TREINO-002, RF-SAU-TREINO-011, RF-SAU-TREINO-015 |
| `QRY-GetWorkoutPlan` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Plano ativo do membro, com o próximo treino; e os planos inativos. | `get_workout_plan` | RF-SAU-TREINO-006, RF-SAU-TREINO-010 |
| `QRY-ListWorkoutPlans` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio); os planos guardados listados são só os dos membros que quem pergunta pode ver | Plano ativo do membro, planos guardados da família (dono e resumo: dias, treinos, folgas) e treinos livres do membro. | `list_workout_plans` | RF-SAU-TREINO-018 |
| `QRY-GetTrainingDefaults` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Padrões de série do membro: `sets`, `reps`, `durationSeconds`, `restSeconds` e `updatedAt` (`null` quando valem os do app: 3 × 12, 60 s e 90 s de descanso). | `get_training_defaults` | RF-SAU-TREINO-019 |
| `QRY-SearchExercises` | qualquer membro da família | Busca na biblioteca (base e personalizados da família) por nome e sinônimos, com filtros. | `search_exercises` | RF-SAU-EXERCICIO-001, RF-SAU-TREINO-014 |
| `QRY-GetExercise` | qualquer membro da família | Exercício com músculos, equipamento, tipo de registro e passos. | `get_exercise` | RF-SAU-EXERCICIO-002 |
| `QRY-GetExerciseHistory` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Sessões do exercício para o membro, com 1RM estimado e volume; inclui a nota da última vez. | `get_exercise_history` | RF-SAU-EXERCICIO-005, RF-SAU-EXECUCAO-009 |
| `QRY-ListPersonalRecords` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Recordes pessoais do membro (por exercício ou todos; ou só os de uma sessão). | `list_personal_records` | RF-SAU-EXERCICIO-006, RF-SAU-EXECUCAO-007 |
| `QRY-GetActiveWorkoutSession` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Sessão em andamento do membro guardada no serviço (web-app e assistente), para retomar. | `get_active_workout_session` | RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-009 |
| `QRY-GetWorkoutSessionSummary` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Resumo de uma sessão salva: duração, volume, séries, recordes e mapa muscular. | não exposto | RF-SAU-EXECUCAO-007 |
| `QRY-ListGoals` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Objetivos do membro por estado, com o andamento e os instantes `createdAt` e `statusChangedAt` (DEC-050). | `list_goals` | RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-007 |
| `QRY-GetHomeHealthSummary` | adulto da família (os membros ativos que ele pode ver) | Saúde do Início: treino de hoje, sessões e dias cumpridos no período (até 92 dias), objetivo em destaque e os passos do guia, numa chamada só. Os dias passados contam pelo plano em vigor em cada dia, que o serviço guarda (INI-P-19, DEC-318). | não exposto | RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-010, RF-INI-PASSOS-004 |
| `QRY-GetGoal` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Objetivo com andamento, prazo, `createdAt` e `statusChangedAt` (DEC-050). | `get_goal` | RF-SAU-OBJETIVO-003 |
| `QRY-GetProgressHistory` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Registros de uma medida ou de um objetivo, por data, para o histórico e o gráfico (padrão: últimos 2 meses); cada um com autor, `createdAt`, quem editou e `editedAt` (RN-SAU-PROGRESSO-006, DEC-050). | `get_progress_history` | RF-SAU-PROGRESSO-002 |
| `QRY-ListBodyAssessments` | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | Avaliações corporais do membro, da mais recente para a mais antiga: `assessmentId`, `date`, `protocolId`, `measureCount` e `estimatedBodyFatPercent` (null sem estimativa). Os valores de cada medida ficam em `QRY-GetProgressHistory` (DEC-050). | não exposto | RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008 |
| `QRY-GetHealthProfile` | self; outro adulto ativo da família (DIV-015). Dependente: 422 `dependent-no-health-profile` | Perfil de saúde do membro: `sex`, `birthDate`, `heightCm`, `activityLevel`, `restingEnergyKcal` e `updatedAt`, com `null` no que não foi informado. | não exposto | RF-SAU-PROGRESSO-008 |

## Eventos

| ID (`type` = `mfp.health.<Nome>.v1`) | Quando | Campos principais de `data` | Consumidores previstos |
|---|---|---|---|
| `EVT-WorkoutCreated` | Treino criado (inclui cópia). | `workoutId`, `memberId`, `name`, `exerciseCount`, `copiedFrom` | projeções |
| `EVT-WorkoutUpdated` | Treino alterado. | `workoutId`, `memberId`, `exerciseCount` | projeções |
| `EVT-WorkoutDeleted` | Treino excluído (sai do plano; sessões ficam). | `workoutId`, `memberId` | projeções |
| `EVT-WorkoutPlanSet` | Plano criado, alterado ou reativado (passa a ser o ativo). | `planId`, `memberId`, `model`, `deactivatedPlanId` | projeções |
| `EVT-WorkoutPlanArchived` | Plano ativo guardado; os treinos dele ficam livres. | `planId`, `memberId` | projeções |
| `EVT-WorkoutPlanDeleted` | Plano guardado excluído; os treinos dele ficam livres. | `planId`, `memberId` | projeções |
| `EVT-TrainingDefaultsSet` | Padrões de série do membro alterados. | `memberId`, `updatedBy` | projeções |
| `EVT-WorkoutCopied` | Treino ou plano copiado para outro membro. | `scope`, `sourceId`, `sourceMemberId`, `targetMemberId`, `createdIds` | projeções |
| `EVT-WorkoutSessionCompleted` | Sessão salva (registro rápido ou execução guiada); faz o plano avançar e atualiza histórico e recordes. | `sessionId`, `memberId`, `workoutId`, `mode`, `performedAt`, `durationMinutes`, `setCount`, `recordedBy` | projeções (histórico, recordes, próximo treino) |
| `EVT-WorkoutSessionUpdated` | Sessão salva corrigida. | `sessionId`, `memberId` | projeções (recordes recalculados) |
| `EVT-WorkoutSessionDeleted` | Sessão salva excluída. | `sessionId`, `memberId` | projeções (recordes recalculados) |
| `EVT-CustomExerciseCreated` | Personalizado criado. | `exerciseId`, `createdBy` | projeções (busca) |
| `EVT-CustomExerciseUpdated` | Personalizado alterado. | `exerciseId` | projeções (busca) |
| `EVT-CustomExerciseDeleted` | Personalizado excluído. | `exerciseId`, `removedFromWorkoutIds` | projeções (busca, treinos) |
| `EVT-WorkoutSessionStarted` | Sessão guiada aberta no serviço. | `sessionId`, `memberId`, `workoutId`, `recordedBy` | projeções |
| `EVT-WorkoutSessionDiscarded` | Sessão em andamento descartada. | `sessionId`, `memberId` | projeções |
| `EVT-GoalCreated` | Objetivo criado. | `goalId`, `memberId`, `type`, `measureId`, `createdAt`, `targetBodyWeightKg` (objetivo de peso de adulto, DEC-744; senão null) | projeções; `servico-alimentacao` |
| `EVT-GoalUpdated` | Objetivo alterado ou mudou de estado. | `goalId`, `memberId`, `status`, `statusChangedAt`, `targetBodyWeightKg` (DEC-744) | projeções; `servico-alimentacao` |
| `EVT-GoalDeleted` | Objetivo e registros excluídos. | `goalId`, `memberId`, `deletedEntryCount` | projeções |
| `EVT-ProgressRecorded` | Registro de progresso criado (manual, de avaliação, estimado ou inicial de objetivo). | `entryId`, `memberId`, `measureId`, `performanceName`, `date`, `source`, `goalIds`, `recordedBy`, `createdAt`, `bodyWeightKg` (peso corporal de adulto, DEC-744; senão null) | projeções (valor atual e andamento dos objetivos); `servico-alimentacao` |
| `EVT-ProgressEntryUpdated` | Registro corrigido. | `entryId`, `memberId`, `editedBy`, `createdAt` (o original), `editedAt`, `date`, `bodyWeightKg` (DEC-744) | projeções; `servico-alimentacao` |
| `EVT-ProgressEntryDeleted` | Registro excluído. | `entryId`, `memberId` | projeções; `servico-alimentacao` |
| `EVT-BodyAssessmentRecorded` | Avaliação corporal registrada. | `assessmentId`, `memberId`, `protocolId`, `date`, `entryIds`, `hasEstimate` | projeções |
| `EVT-BodyAssessmentDeleted` | Avaliação e registros excluídos. | `assessmentId`, `memberId`, `deletedEntryIds` | projeções |
| `EVT-HealthProfileUpdated` | Perfil de saúde alterado (pelo command próprio ou pela avaliação de dobras). Leva os valores do perfil para a meta sugerida (DEC-744). | `memberId`, `updatedBy`, `updatedAt`, `sex`, `birthDate`, `heightCm`, `activityLevel`, `restingEnergyKcal` | projeções; `servico-alimentacao` |

## Requisitos sem contrato próprio

| Requisito | Por quê |
|---|---|
| RF-SAU-TREINO-009 | Sem delegação (`SAU-P-02`, decidido): a edição entre adultos usa os mesmos contratos de treino, com o autor registrado |
| RF-SAU-EXECUCAO-004 | O timer de descanso roda no aparelho, a partir do instante de término guardado na sessão (ADR-0039) |

## Perguntas em aberto

Nenhuma própria deste catálogo. Valem as perguntas 3 (slug `health`) e 4 (confirmação condicional) do [`README.md`](README.md#perguntas-em-aberto).
