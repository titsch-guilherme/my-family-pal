---
id: CAP-IA-FERRAMENTAS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/03-saude-e-exercicios]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-12
---

# catalogo-de-ferramentas

## Resumo

Lista única das ferramentas que o assistente pode usar. Cada ferramenta espelha um command ou query do sistema e tem dono (capacidade de origem), regra de permissão e nível de confirmação. Toda capacidade nova registra aqui suas ferramentas (invariante AI Native). As colunas "Quem pode usar" e "Confirmação" vêm do `uso-via-assistente` de cada capacidade, que é a casa da informação; em caso de divergência, vale a capacidade.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | invariante AI Native | rascunho |
| RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | derivado | rascunho |
| RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | invariante 4 (`api-agente` isolada) | rascunho |
| RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | pedido (item 4.1.2) | rascunho |
| RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | pedido (iteração 3: gestão do dependente) | rascunho |
| RF-IA-FERRAMENTAS-006 | Catálogo atualizado junto com a capacidade | `AGENTS.md` seção 5 | rascunho |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Legenda

- **Tipo:** `Q` = query (só leitura), `C` = command (altera dados).
- **Quem pode usar:** `ADM` administrador · `MEM` qualquer membro adulto ativo · `RESP` responsável pelo dependente-alvo · `PRÓPRIO` o próprio usuário · `DEPENDENTE*` dependente com conta vinculada, com as restrições de `RN-IDF-MEMBRO-007` (decidido em 2026-12-07, PQ-026). Entre adultos não há restrição: `PRÓPRIO` em dado de adulto vale também para outro adulto (`MEM`), conforme PQ-028 e PQ-144.
- **Alvo:** a ferramenta recebe um membro-alvo (`RF-IA-FERRAMENTAS-005`).
- **Confirmação:** nenhuma · simples · reforçada (`RF-IA-LIMITES-004`).
- **Disp.:** devolve botão de ação no dispositivo (`RN-IA-CONVERSA-011`).
- **Sensível:** `S` dado de saúde · `M` dado de dependente → `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- **Contrato:** command ou query espelhado (`RN-IA-FERRAMENTAS-003`), conforme o catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos`. Quando o nível de confirmação depende do estado (ex.: `generate_weekly_menu`, `update_menu_meal`, `delete_goal`), o contrato declara o nível condicional (ver seção 2 do README de CQRS).

## Catálogo — 04 Assistente (ferramentas do próprio assistente)

| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Sensível | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|---|
| `get_current_user_context` | Q | conversacao | todos (o próprio usuário) | — | nenhuma | — | M | RF-IA-CONVERSA-003 | `QRY-GetMyContext` |
| `list_my_assistant_actions` | Q | confirmacoes-e-limites | PRÓPRIO [sugestão IA-P-11] | — | nenhuma | — | S, M | RF-IA-LIMITES-008 | `QRY-ListMyAssistantActions` (publicada pelo `api-agente`, dono da auditoria; ver nota 2) |

## Catálogo — 01 Identidade e família (completo, rascunho)

| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Sensível | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|---|
| `get_family` | Q | gestao-de-familia | MEM, DEPENDENTE* | — | nenhuma | — | — | RF-IDF-FAMILIA-002 | `QRY-GetFamily` |
| `list_family_members` | Q | cadastro-de-membros | MEM, DEPENDENTE* (pendentes só ADM) | — | nenhuma | — | M | RF-IDF-FAMILIA-002 | `QRY-ListFamilyMembers` |
| `get_member_profile` | Q | cadastro-de-membros | MEM, DEPENDENTE* (conforme matriz) | sim | nenhuma | — | M | RF-IDF-MEMBRO-002, -008 | `QRY-GetMemberProfile` |
| `create_invite` | C | convites | ADM | — | nenhuma | compartilhar | — | RF-IDF-CONVITE-001 a -003 | `CMD-CreateInvite` |
| `list_pending_invites` | Q | convites | ADM | — | nenhuma | — | — | RF-IDF-CONVITE-003 | `QRY-ListPendingInvites` |
| `share_invite_again` | Q [proposta; ver nota 1] | convites | ADM | sim | nenhuma | compartilhar | — | RF-IDF-CONVITE-006 | `QRY-GetInviteShareLink` |
| `renew_invite` | C | convites | ADM | sim | nenhuma | compartilhar | — | RF-IDF-CONVITE-008 | `CMD-RenewInvite` |
| `cancel_invite` | C | convites | ADM | sim | simples | — | — | RF-IDF-CONVITE-007 | `CMD-RevokeInvite` |
| `create_dependent_link_invite` | C | convites | RESP | sim | nenhuma | compartilhar | M | RF-IDF-CONVITE-014 | `CMD-CreateAccountLinkInvite` |
| `add_dependent_member` | C | cadastro-de-membros | ADM | — | nenhuma | — | M | RF-IDF-MEMBRO-001 | `CMD-AddDependent` |
| `update_member_name` | C | cadastro-de-membros | PRÓPRIO; RESP (dependente); ADM (pendente) | sim | nenhuma | — | — | RF-IDF-MEMBRO-009 | `CMD-UpdateMemberProfile` |
| `unlink_dependent_account` | C | cadastro-de-membros | RESP | sim | simples | — | M | RF-IDF-MEMBRO-006 | `CMD-UnlinkAccountFromMember` |
| `convert_dependent_to_adult` | C | cadastro-de-membros | RESP | sim | reforçada | — | M | RF-IDF-MEMBRO-007 | `CMD-ConvertDependentToAdult` |
| `rename_family` | C | gestao-de-familia | ADM | — | simples | — | — | RF-IDF-FAMILIA-003 | `CMD-RenameFamily` |
| `promote_member_to_admin` | C | gestao-de-familia | ADM | sim | simples | — | — | RF-IDF-FAMILIA-004 | `CMD-ChangeMemberRole` (`role=admin`) |
| `revoke_admin_role` | C | gestao-de-familia | ADM | sim | simples | — | — | RF-IDF-FAMILIA-005 | `CMD-ChangeMemberRole` (`role=member`) |
| `remove_member` | C | gestao-de-familia | ADM (RESP para dependente) | sim | reforçada | — | M | RF-IDF-FAMILIA-006, -007 | `CMD-RemoveMember` |
| `leave_family` | C | gestao-de-familia | MEM (não exclui a família pelo assistente) | — | reforçada | — | — | RF-IDF-FAMILIA-008 | `CMD-LeaveFamily` |
| `delete_account` | — **só pela interface** (sem ferramenta; PQ-030, PQ-041) | autenticacao-google | PRÓPRIO (adulto) | — | reforçada + reautenticação, na interface | — | S, M | RF-IDF-AUTH-010 (proposto) | `CMD-DeleteUserAccount` (não exposto ao assistente) |

**Sem ferramenta (exclusões justificadas):** entrar com Google e sair da conta (`autenticacao-google/uso-via-assistente`), aceitar convite (feito pelo convidado com o próprio login), criar a primeira família (assistente exige família), saída que exclui a família (decidido em 2026-12-07, PQ-041), exclusão da conta (`delete_account` → `CMD-DeleteUserAccount`: **só pela interface**, com reautenticação, `RF-IDF-AUTH-010`, PQ-030 e PQ-041; `RNF-PRIV-006`).

**Nota 1 — `share_invite_again`.** Compartilhar de novo reutiliza o **mesmo** link e não renova a validade (`RN-IDF-CONVITE-010`); por isso não altera estado e a proposta da arquitetura é uma **query** (`QRY-GetInviteShareLink`) que devolve o link vigente, mais a ação de dispositivo "Compartilhar" (folha nativa). O `uso-via-assistente` de `convites` ainda a classifica como command: alinhar lá (a capacidade é a casa da informação). Devolver o mesmo link exige que o servidor consiga recuperar o token, hoje guardado só como hash: ver pergunta em `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md`.

**Nota 2 — `list_my_assistant_actions`.** O registro de auditoria (`AgentAuditRecord`) é dado próprio do `api-agente` (`03-arquitetura/01-sistema/04-dados`, `03-arquitetura/02-por-componente/api-agente`); nenhum serviço CQRS o guarda. A proposta é uma query publicada pelo próprio `api-agente` (`GET /agent/v1/queries/ListMyAssistantActions`), filtrada pelo `sub` do token, que também pode servir a uma tela no app. Visibilidade para responsáveis (ações sobre os dependentes) segue `IA-P-11`.

## Catálogo — 02 Alimentação (rascunho)

Derivado dos `uso-via-assistente` das capacidades de `01-requisitos-funcionais/02-alimentacao` (casa da informação). Ações sobre outro membro seguem `RN-IDF-MEMBRO-005` (dependente: só RESP) e `RN-IDF-MEMBRO-012`; adultos leem e alteram a meta de outros adultos (`RN-ALI-MACRO-006`, `RN-IA-LIMITES-009`; decidido em 2026-12-07, PQ-028). Contratos: catálogo do `servico-alimentacao` pendente (`03-arquitetura/01-sistema/03-cqrs-e-eventos`, seção 8); nome provisório = nome da ferramenta em PascalCase (ex.: `generate_weekly_menu` → `CMD-GenerateWeeklyMenu`).

| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Sensível | Requisitos |
|---|---|---|---|---|---|---|---|---|
| `get_weekly_menu` | Q | [cardapio-semanal](../../../02-alimentacao/capacidades/cardapio-semanal/README.md) | MEM, DEPENDENTE* (cobertura; metas de outros adultos visíveis a adultos, `RN-ALI-MACRO-006`) | — | nenhuma | — | S (cobertura) | RF-ALI-CARDAPIO-001, -003, -008, -011 |
| `generate_weekly_menu` | C | cardapio-semanal | MEM | — | nenhuma se a semana não tem cardápio; simples se substitui um existente | — | S | RF-ALI-CARDAPIO-002, -006, -007, -009 |
| `update_menu_meal` | C | cardapio-semanal | MEM | — | nenhuma em Rascunho; simples em Aprovado (decidido em 2026-12-12, ALI-P-05) | — | — | RF-ALI-CARDAPIO-004 |
| `duplicate_meal` | C | cardapio-semanal | MEM | — | nenhuma em Rascunho; simples em Aprovado | — | — | RF-ALI-CARDAPIO-010 (proposto, backlog; PQ-145) |
| `duplicate_weekly_menu` | C | cardapio-semanal | MEM | — | simples se substitui cardápio existente | — | S | RF-ALI-CARDAPIO-012 (proposto, backlog; PQ-145) |
| `approve_weekly_menu` | C | cardapio-semanal | MEM | — | simples | — | — | RF-ALI-CARDAPIO-005 |
| `search_recipes` | Q | [catalogo-de-receitas](../../../02-alimentacao/capacidades/catalogo-de-receitas/README.md) | MEM, DEPENDENTE* (só consulta) | — | nenhuma | — | — | RF-ALI-RECEITA-001 |
| `get_recipe` | Q | catalogo-de-receitas | MEM, DEPENDENTE* | — | nenhuma | — | — | RF-ALI-RECEITA-002, -006 |
| `create_recipe` | C | catalogo-de-receitas | MEM | — | nenhuma | — | — | RF-ALI-RECEITA-003 |
| `update_recipe` | C | catalogo-de-receitas | MEM | — | nenhuma | — | — | RF-ALI-RECEITA-004 |
| `delete_recipe` | C | catalogo-de-receitas | MEM | — | simples | — | — | RF-ALI-RECEITA-005 |
| `search_foods` | Q | [catalogo-de-alimentos](../../../02-alimentacao/capacidades/catalogo-de-alimentos/README.md) | MEM, DEPENDENTE* (só consulta) | — | nenhuma | — | — | RF-ALI-ALIMENTO-001, -003 |
| `get_food` | Q | catalogo-de-alimentos | MEM, DEPENDENTE* | — | nenhuma | — | — | RF-ALI-ALIMENTO-003 |
| `lookup_food_by_barcode` | Q | catalogo-de-alimentos | MEM | — | nenhuma | "Abrir leitor" [sugestão IA-P-08] | — | RF-ALI-ALIMENTO-002, -008 |
| `add_food_to_family_catalog` | C | catalogo-de-alimentos | MEM | — | nenhuma | — | — | RF-ALI-ALIMENTO-004 |
| `create_food` | C | catalogo-de-alimentos | MEM | — | nenhuma | — | — | RF-ALI-ALIMENTO-005, -008 |
| `update_food` | C | catalogo-de-alimentos | MEM | — | nenhuma | — | — | RF-ALI-ALIMENTO-006 |
| `delete_food` | C | catalogo-de-alimentos | MEM | — | simples | — | — | RF-ALI-ALIMENTO-007 |
| `get_member_macro_targets` | Q | [macros-por-membro](../../../02-alimentacao/capacidades/macros-por-membro/README.md) | MEM (a própria ou de outro adulto), RESP, DEPENDENTE* (a própria) | sim | nenhuma | — | S, M | RF-ALI-MACRO-003, -008 |
| `set_member_macro_targets` | C | macros-por-membro | MEM (a própria ou de outro adulto), RESP (dependente) | sim | nenhuma | — | S, M | RF-ALI-MACRO-001, -002, -004, -006, -009, -011 |
| `delete_member_macro_targets` | C | macros-por-membro | MEM (a própria ou de outro adulto), RESP (dependente) | sim | simples | — | S, M | RF-ALI-MACRO-005 |
| `calculate_suggested_macro_targets` | Q | macros-por-membro | MEM (a própria ou de outro adulto); nunca dependente | sim | nenhuma | — | S | RF-ALI-MACRO-010, -012 (decidido em 2026-12-12, ALI-P-24) |
| `get_food_diary` | Q | [diario-alimentar](../../../02-alimentacao/capacidades/diario-alimentar/README.md) | PRÓPRIO, MEM (outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-ALI-DIARIO-001, -002, -011 a -014, -016 (decidido em 2026-12-12, ALI-P-21) |
| `log_food` | C | diario-alimentar | PRÓPRIO, MEM (outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma (cartão com "Desfazer"); simples quando vem de descrição livre (`RN-IA-REGISTRO-004`) | — | S, M | RF-ALI-DIARIO-003, -005, -007, -017; RF-IA-REGISTRO-001 |
| `log_planned_meal` | C | diario-alimentar | os mesmos de `log_food` | sim | nenhuma | — | S, M | RF-ALI-DIARIO-006 |
| `update_diary_entry` | C | diario-alimentar | os mesmos de `log_food` | sim | nenhuma | — | S, M | RF-ALI-DIARIO-008 |
| `delete_diary_entry` | C | diario-alimentar | os mesmos de `log_food` | sim | simples | — | S, M | RF-ALI-DIARIO-008 |
| `copy_diary_meal` | C | diario-alimentar | os mesmos de `log_food` | sim | nenhuma | — | S, M | RF-ALI-DIARIO-010 |
| `set_favorite_item` | C | diario-alimentar | PRÓPRIO, RESP | sim | nenhuma | — | — | RF-ALI-DIARIO-009 |
| `get_dietary_restrictions` | Q | [preferencias-e-restricoes](../../../02-alimentacao/capacidades/preferencias-e-restricoes/README.md) | PRÓPRIO, MEM (outro adulto), RESP, DEPENDENTE* (as próprias) | sim | nenhuma | — | S, M | RF-ALI-RESTRICAO-001 a -003 (decidido em 2026-12-12, ALI-P-26) |
| `set_dietary_restrictions` | C | preferencias-e-restricoes | PRÓPRIO, MEM (outro adulto), RESP, DEPENDENTE* (as próprias) | sim | simples | — | S, M | RF-ALI-RESTRICAO-001 a -003 |
| `set_food_allergens` | C | preferencias-e-restricoes | MEM | — | nenhuma | — | — | RF-ALI-RESTRICAO-006 |
| `add_food_measure` | C | catalogo-de-alimentos | MEM | — | nenhuma | — | — | RF-ALI-ALIMENTO-010 (decidido em 2026-12-12, ALI-P-28) |

**Sem ferramenta:** registro por foto (`ALI-P-30`); delegação de metas entre adultos (não existe; decidido em 2026-12-07, PQ-028); marcar refeição como "sobra" (tipo removido; use `duplicate_meal`, PQ-145); leitura do código de barras pela câmera (ação do dispositivo, via botão "Abrir leitor"); apagar cardápios ou histórico em massa (`RN-IA-LIMITES-006`); importar receitas de sites ou fotos (decidido em 2026-12-12, ALI-P-11); editar o catálogo base (só operadores no backoffice, que não usam o assistente: `IA-P-12`).

## Catálogo — 03 Saúde e exercícios (rascunho)

Derivado dos `uso-via-assistente` das capacidades de `01-requisitos-funcionais/03-saude-e-exercicios`. Toda ferramenta recebe um membro-alvo (padrão: o próprio usuário); adultos leem e alteram dados de saúde de outros adultos (`RN-IA-LIMITES-009`; decidido em 2026-12-07, PQ-028 e PQ-144); dependentes só pelo responsável. Contratos: catálogo do `servico-saude` pendente; mesma convenção de nome provisório.

| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Sensível | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|---|
| `list_workouts` | Q | [treinos](../../../03-saude-e-exercicios/capacidades/treinos/README.md) | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-TREINO-001, -008 | `QRY-ListWorkouts` |
| `get_workout` | Q | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-TREINO-002 | `QRY-GetWorkout` |
| `create_workout` | C | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-TREINO-003, -008 | `CMD-CreateWorkout` |
| `update_workout` | C | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-TREINO-004, -008, -011 a -015 | `CMD-UpdateWorkout` |
| `delete_workout` | C | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | simples | — | S, M | RF-SAU-TREINO-005 | `CMD-DeleteWorkout` |
| `get_workout_schedule` | Q | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-TREINO-006 | `QRY-GetWorkoutPlan` |
| `set_workout_schedule` | C | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-TREINO-006 | `CMD-SetWorkoutPlan` |
| `log_workout_session` | C | treinos | MEM (de si ou de outro adulto), DEPENDENTE* (o próprio), RESP | sim | nenhuma | — | S, M | RF-SAU-TREINO-007 | `CMD-LogWorkoutSession` |
| `get_workout_plan` | Q | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-TREINO-010 (2026-12-09) | `QRY-GetWorkoutPlan` |
| `set_workout_plan` | C | treinos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-TREINO-010 (2026-12-09) | `CMD-SetWorkoutPlan` |
| `copy_workout` | C | treinos | quem pode alterar o membro de destino (`RN-SAU-TREINO-016`) | sim | simples | — | S, M | RF-SAU-TREINO-016 (2026-12-09) (decidido em 2026-12-09, SAU-P-22) | `CMD-CopyWorkout` |
| `search_exercises` | Q | [exercicios](../../../03-saude-e-exercicios/capacidades/exercicios/README.md) | qualquer membro da família | — | nenhuma | — | — | RF-SAU-EXERCICIO-001 (2026-12-09) | `QRY-SearchExercises` |
| `get_exercise` | Q | exercicios | qualquer membro da família | — | nenhuma | — | — | RF-SAU-EXERCICIO-002 (2026-12-09) | `QRY-GetExercise` |
| `create_custom_exercise` | C | exercicios | MEM, DEPENDENTE* | — | nenhuma | — | — | RF-SAU-EXERCICIO-003 (2026-12-09) | `CMD-CreateCustomExercise` |
| `update_custom_exercise` | C | exercicios | MEM, DEPENDENTE* (os que criou) | — | nenhuma | — | — | RF-SAU-EXERCICIO-004 (2026-12-09) | `CMD-UpdateCustomExercise` |
| `delete_custom_exercise` | C | exercicios | MEM, DEPENDENTE* (os que criou) | — | simples | — | — | RF-SAU-EXERCICIO-004 (2026-12-09) | `CMD-DeleteCustomExercise` |
| `get_exercise_history` | Q | exercicios | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-EXERCICIO-005 (2026-12-09) | `QRY-GetExerciseHistory` |
| `list_personal_records` | Q | exercicios | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-EXERCICIO-006 (2026-12-09) | `QRY-ListPersonalRecords` |
| `get_active_workout_session` | Q | [execucao-de-treino](../../../03-saude-e-exercicios/capacidades/execucao-de-treino/README.md) | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (a própria) | sim | nenhuma | — | S, M | RF-SAU-EXECUCAO-001, -009 (2026-12-09) | `QRY-GetActiveWorkoutSession` |
| `start_workout_session` | C | execucao-de-treino | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (a própria) | sim | nenhuma | sim (abre a execução) | S, M | RF-SAU-EXECUCAO-001 (2026-12-09) | `CMD-StartWorkoutSession` |
| `log_workout_set` | C | execucao-de-treino | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (a própria) | sim | nenhuma | — | S, M | RF-SAU-EXECUCAO-002 (2026-12-09) | `CMD-LogWorkoutSet` |
| `finish_workout_session` | C | execucao-de-treino | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (a própria) | sim | simples quando há séries por fazer | — | S, M | RF-SAU-EXECUCAO-007, -008 (2026-12-09) | `CMD-FinishWorkoutSession` |
| `discard_workout_session` | C | execucao-de-treino | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (a própria) | sim | simples | — | S, M | RF-SAU-EXECUCAO-008 (2026-12-09) | `CMD-DiscardWorkoutSession` |
| `list_goals` | Q | [objetivos](../../../03-saude-e-exercicios/capacidades/objetivos/README.md) | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-OBJETIVO-001, -003, -007 | `QRY-ListGoals` |
| `get_goal` | Q | objetivos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-OBJETIVO-003 | `QRY-GetGoal` |
| `create_goal` | C | objetivos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-OBJETIVO-002, -007 | `CMD-CreateGoal` |
| `update_goal` | C | objetivos | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (os próprios) | sim | nenhuma | — | S, M | RF-SAU-OBJETIVO-004, -005 | `CMD-UpdateGoal` |
| `delete_goal` | C | objetivos | MEM (de si ou de outro adulto), RESP | sim | simples se só há o registro inicial; reforçada se há outros registros (`RN-SAU-OBJETIVO-007`, (decidido em 2026-12-09, SAU-P-12)) | — | S, M | RF-SAU-OBJETIVO-006 | `CMD-DeleteGoal` |
| `record_progress` | C | [progresso](../../../03-saude-e-exercicios/capacidades/progresso/README.md) | MEM (de si ou de outro adulto), DEPENDENTE* (o próprio), RESP | sim | nenhuma | — | S, M | RF-SAU-PROGRESSO-001, -005, -006 | `CMD-RecordProgress` |
| `record_body_assessment` | C | progresso | MEM (de si ou de outro adulto), DEPENDENTE* (o próprio), RESP | sim | simples | — | S, M | RF-SAU-PROGRESSO-007, -008 | `CMD-RecordBodyAssessment` |
| `get_progress_history` | Q | progresso | MEM (de si ou de outro adulto), RESP, DEPENDENTE* (o próprio) | sim | nenhuma | — | S, M | RF-SAU-PROGRESSO-002 | `QRY-GetProgressHistory` |
| `update_progress_entry` | C | progresso | MEM (de si ou de outro adulto), RESP | sim | nenhuma | — | S, M | RF-SAU-PROGRESSO-003 | `CMD-UpdateProgressEntry` |
| `delete_progress_entry` | C | progresso | MEM (de si ou de outro adulto), RESP | sim | simples | — | S, M | RF-SAU-PROGRESSO-004 | `CMD-DeleteProgressEntry` |

**Sem ferramenta:** excluir objetivos em massa (`RN-IA-LIMITES-006`); importar dados de balanças ou relógios (decidido em 2026-12-09, SAU-P-13); sugerir alvos como recomendação de saúde. Sugerir ou montar planos de treino é capacidade própria do assistente (`RF-IA-PLANOS-001`, decidido em 2026-12-09, SAU-P-14).

Observação: no protótipo inicial, o assistente registra o peso do Pedro a pedido de outra pessoa ("Registra que o Pedro pesou 54,2 kg hoje"). Se Pedro for dependente, só o responsável por ele pode pedir; se for adulto, qualquer adulto da família pode (`RN-IA-LIMITES-009`; decidido em 2026-12-07, PQ-028).

## Catálogo — 05 Backoffice

**Nenhuma ferramenta.** Operadores do backoffice não usam o assistente (`IA-P-12`); ver `01-requisitos-funcionais/05-backoffice/capacidades/*/uso-via-assistente`. O assistente da família só **lê** o catálogo base pelas ferramentas de alimentos acima.

## Catálogo — 06 Landing page

**Nenhuma ferramenta** (proposto em 2026-12-08). A landing é pública e sem login: não há usuário autenticado cujas capacidades o assistente possa herdar (`RF-IA-LIMITES-001`, ADR-0017), e ela não opera dados da família. Os exemplos do assistente publicados na landing precisam corresponder a ferramentas deste catálogo em produção (`RN-LND-INICIO-011`, `RN-LND-RECURSOS-005`); ver `01-requisitos-funcionais/06-landing-page/capacidades/*/uso-via-assistente`.
