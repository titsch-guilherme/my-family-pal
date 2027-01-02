---
id: CAP-IA-FERRAMENTAS
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/03-saude-e-exercicios, codigo/contratos]
afeta: [api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-24
---

# catalogo-de-ferramentas

## Resumo

Lista única das ferramentas que o assistente pode usar. Cada ferramenta espelha um command ou query do sistema e tem dono (capacidade de origem), regra de permissão e nível de confirmação. Toda capacidade nova registra aqui suas ferramentas (invariante AI Native).

As tabelas dos módulos 01, 02 e 03 são **geradas dos contratos** (`x-assistant` e `x-contract` de cada schema em `codigo/contratos/`), que são a fonte da ficha de cada ferramenta:

```bash
python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py catalogo
```

Não edite as tabelas entre os marcadores `gerado`. Para mudar uma ferramenta, mude o contrato e gere de novo. `avaliacao.py verificar` acusa tabela desatualizada.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | invariante AI Native | aprovado |
| RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | derivado | aprovado |
| RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | invariante 4 (`api-agente` isolada) | aprovado |
| RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | pedido (item 4.1.2) | aprovado |
| RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | pedido (iteração 3: gestão do dependente) | aprovado |
| RF-IA-FERRAMENTAS-006 | Catálogo atualizado junto com a capacidade | `AGENTS.md` seção 5 | aprovado |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Legenda

- **Tipo:** `Q` = query (só leitura), `C` = command (altera dados).
- **Quem pode usar:** a autorização do contrato. `self` o próprio usuário · `admin` administrador · `guardian` responsável pelo dependente-alvo, como o módulo dono do dado define (`RN-IA-LIMITES-008`) · `dependent com conta` dependente com conta vinculada, com as restrições de `RN-IDF-MEMBRO-007` (decidido em 2026-12-07, PQ-026). Entre adultos não há restrição (PQ-028 e PQ-144).
- **Alvo:** a ferramenta recebe um membro-alvo (`RF-IA-FERRAMENTAS-005`).
- **Confirmação:** nenhuma · simples · reforçada · condicional (depende do estado; a regra está na capacidade de origem) (`RF-IA-LIMITES-004`).
- **Disp.:** devolve botão de ação no dispositivo (`RN-IA-CONVERSA-011`).
- **Contrato:** command ou query espelhado (`RN-IA-FERRAMENTAS-003`), no catálogo de `03-arquitetura/01-sistema/03-cqrs-e-eventos` e com schema em `codigo/contratos/`.

## Catálogo — 04 Assistente (ferramentas do próprio assistente)

| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|
| `get_current_user_context` | Q | conversacao | self | — | nenhuma | — | RF-IA-CONVERSA-003, RF-IA-CONVERSA-006 | `QRY-GetMyContext` (serviço de identidade) |
| `list_my_assistant_actions` | Q | confirmacoes-e-limites | self; guardian (ações sobre os dependentes) (decidido em 2026-12-13, IA-P-11) | sim | nenhuma | abre a tela "Ações do assistente" | RF-IA-LIMITES-008, RF-IA-LIMITES-013 | `QRY-ListMyAssistantActions` (publicada pelo `api-agente`) |
| `ask_to_choose` | Q | conversacao | self | — | nenhuma | — | RF-IA-CONVERSA-004 | nenhum: mostra de 2 a 4 botões com pessoas ou itens que o serviço já devolveu, e a escolha vira a próxima mensagem |
| `pick_photo` | Q | receita-por-foto-ou-texto | self adulto | — | nenhuma | abre a câmera ou a galeria | RF-IA-RECEITA-001 | nenhum: mostra o botão "Escolher foto"; a foto só vai com a próxima mensagem, depois do toque (DEC-1525) |

As demais operações do `api-agente` (enviar mensagem, parar, confirmar, listar e apagar conversas) são do **app**, não do modelo: não são ferramentas. Estão no [catálogo do assistente](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md).

### Ferramentas de proposta

Três capacidades do assistente produzem uma **proposta** que a pessoa revisa antes de salvar. A proposta não é um command de serviço: é um cartão montado pelo `api-agente` com o conteúdo estruturado devolvido pelo modelo e validado contra o schema do command que será usado ao salvar (ADR-0054).

| Ferramenta | Capacidade | O que produz | Ao salvar, usa | Requisitos |
|---|---|---|---|---|
| `propose_workout_plan` | planos-de-treino | Proposta de plano com treinos | `CMD-CreateWorkout` (um por treino) e `CMD-SetWorkoutPlan` | RF-IA-PLANOS-001 |
| `propose_meal_log` | registro-alimentar | Proposta de refeição com itens do catálogo | `CMD-LogFood` (um só, com todos os itens) | RF-IA-REGISTRO-001 |
| `propose_recipe` | receita-por-foto-ou-texto | Proposta de receita com ingredientes do catálogo | `CMD-CreateRecipe` | RF-IA-RECEITA-001 |

## Catálogo — 01 Identidade e família

<!-- gerado:ferramentas:family -->
| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|
| `get_current_user_context` | Q | autenticacao-google | self | — | nenhuma | — | RF-IDF-AUTH-003, RF-IDF-AUTH-005, RF-IDF-AUTH-009, RF-IDF-FAMILIA-006, RF-IA-CONVERSA-003 | `QRY-GetMyContext` |
| `get_member_profile` | Q | cadastro-de-membros | membro da família, conforme RN-IDF-MEMBRO-012 | sim | nenhuma | — | RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-008 | `QRY-GetMemberProfile` |
| `get_my_preferences` | Q | cadastro-de-membros | self | — | nenhuma | — | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PAINEL-008, RF-APP-NAV-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-SAU-EXECUCAO-014 | `QRY-GetMyPreferences` |
| `add_dependent_member` | C | cadastro-de-membros | adulto ativo (todo adulto ativo é guardian dos dependentes, RN-IDF-MEMBRO-004, DIV-015) | — | nenhuma | — | RF-IDF-MEMBRO-001 | `CMD-AddDependent` |
| `convert_dependent_to_adult` | C | cadastro-de-membros | guardian do dependente; só com conta vinculada | sim | reforçada | — | RF-IDF-MEMBRO-007 | `CMD-ConvertDependentToAdult` |
| `create_dependent_link_invite` | C | cadastro-de-membros | guardian do dependente | sim | nenhuma | compartilhar | RF-IDF-MEMBRO-004, RF-IDF-CONVITE-014 | `CMD-CreateAccountLinkInvite` |
| `unlink_dependent_account` | C | cadastro-de-membros | guardian do dependente | sim | simples | — | RF-IDF-MEMBRO-006 | `CMD-UnlinkAccountFromMember` |
| `update_member_name` | C | cadastro-de-membros | self; guardian (dependente); admin (pendente) | sim | nenhuma | — | RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-009 | `CMD-UpdateMemberProfile` |
| `update_my_preferences` | C | cadastro-de-membros | self | — | nenhuma | — | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PAINEL-008, RF-APP-NAV-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-SAU-EXECUCAO-014 | `CMD-UpdateMyPreferences` |
| `list_pending_invites` | Q | convites | adulto ativo; o admin vê todos, o membro só os convites de vínculo dos dependentes (DIV-015) | — | nenhuma | — | RF-IDF-CONVITE-003 | `QRY-ListPendingInvites` |
| `share_invite_again` | Q | convites | admin (join); guardian (link) | — | nenhuma | compartilhar | RF-IDF-CONVITE-006 | `QRY-GetInviteShareLink` |
| `cancel_invite` | C | convites | admin (join); guardian (link) | — | simples | — | RF-IDF-CONVITE-007 | `CMD-RevokeInvite` |
| `create_invite` | C | convites | admin | — | nenhuma | compartilhar | RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-015 | `CMD-CreateInvite` |
| `renew_invite` | C | convites | admin (join); guardian (link, qualquer adulto ativo, DIV-015) | sim | nenhuma | compartilhar | RF-IDF-CONVITE-008 | `CMD-RenewInvite` |
| `get_family` | Q | gestao-de-familia | membro da família | — | nenhuma | — | RF-IDF-FAMILIA-002 | `QRY-GetFamily` |
| `list_family_members` | Q | gestao-de-familia | membro da família | — | nenhuma | — | RF-IDF-FAMILIA-002, RF-IDF-CONVITE-003 | `QRY-ListFamilyMembers` |
| `leave_family` | C | gestao-de-familia | self adulto ativo | — | reforçada | — | RF-IDF-FAMILIA-008, RF-IDF-CONVITE-013 | `CMD-LeaveFamily` |
| `promote_member_to_admin` | C | gestao-de-familia | admin (nunca deixa a família sem admin) | sim | simples | — | RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005 | `CMD-ChangeMemberRole` |
| `remove_member` | C | gestao-de-familia | admin (dependente: guardian, isto é, qualquer adulto ativo, DIV-015); não remove o último admin nem a si mesmo | sim | reforçada | — | RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007 | `CMD-RemoveMember` |
| `rename_family` | C | gestao-de-familia | admin | — | simples | — | RF-IDF-FAMILIA-003 | `CMD-RenameFamily` |
| `revoke_admin_role` | C | gestao-de-familia | admin (nunca deixa a família sem admin) | sim | simples | — | RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005 | `CMD-ChangeMemberRole` |
<!-- /gerado:ferramentas:family -->

**Sem ferramenta (exclusões justificadas):** entrar com Google e sair da conta (`autenticacao-google/uso-via-assistente`), aceitar convite (feito pelo convidado com o próprio login), criar a primeira família (o assistente exige família), saída que exclui a família (decidido em 2026-12-07, PQ-041), exclusão da conta (`CMD-DeleteUserAccount`: **só pela interface**, com reautenticação, `RF-IDF-AUTH-010`, PQ-030 e PQ-041; `RNF-PRIV-006`).

**Nota: `share_invite_again`.** Compartilhar de novo reutiliza o **mesmo** link e não renova a validade (`RN-IDF-CONVITE-010`); por isso é uma query (`QRY-GetInviteShareLink`) que devolve o link vigente, mais a ação de dispositivo "Compartilhar".

## Catálogo — 02 Alimentação

O módulo 02 foi aprovado sem depender do assistente (revisão r02, 2026-12-12): os `uso-via-assistente` das capacidades dele estão marcados como adiados. As ferramentas abaixo vêm dos contratos aprovados do `servico-alimentacao`, que já declaram a exposição ao assistente, e **voltam a valer com a aprovação deste módulo**. As regras de permissão são as das capacidades do 02 (por exemplo, `RN-ALI-MACRO-003` e `RN-ALI-DIARIO-008`).

<!-- gerado:ferramentas:nutrition -->
| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|
| `get_shopping_list` | Q | — | qualquer membro da família com conta, inclusive o dependente (RN-ALI-COMPRAS-013) | — | nenhuma | — | RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007 | `QRY-GetShoppingList` |
| `add_shopping_items` | C | — | qualquer membro da família com conta, inclusive o dependente (RN-ALI-COMPRAS-013) | — | nenhuma | — | RF-ALI-COMPRAS-004 | `CMD-AddShoppingItems` |
| `clear_checked_shopping_items` | C | — | qualquer membro da família com conta, inclusive o dependente (RN-ALI-COMPRAS-013) | — | simples | — | RF-ALI-COMPRAS-007 | `CMD-ClearCheckedShoppingItems` |
| `remove_shopping_item` | C | — | qualquer membro da família com conta, inclusive o dependente (RN-ALI-COMPRAS-013) | — | simples | — | RF-ALI-COMPRAS-004 | `CMD-RemoveShoppingItem` |
| `set_shopping_items_checked` | C | — | qualquer membro da família com conta, inclusive o dependente (RN-ALI-COMPRAS-013) | — | nenhuma | — | RF-ALI-COMPRAS-005 | `CMD-SetShoppingItemsChecked` |
| `update_shopping_item` | C | — | qualquer membro da família com conta, inclusive o dependente (RN-ALI-COMPRAS-013) | — | nenhuma | — | RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-006 | `CMD-UpdateShoppingItem` |
| `get_weekly_menu` | Q | cardapio-semanal | qualquer membro da família (metas de outros adultos visíveis a adultos; dependente com conta vê a própria cobertura) | — | nenhuma | — | RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-011, RF-ALI-MACRO-007, RF-ALI-ALIMENTO-019, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-021 | `QRY-GetWeeklyMenu` |
| `approve_weekly_menu` | C | cardapio-semanal | adulto da família | — | simples | — | RF-ALI-CARDAPIO-005 | `CMD-ApproveWeeklyMenu` |
| `clear_menu_day` | C | cardapio-semanal | adulto da família | — | simples | — | RF-ALI-CARDAPIO-019 | `CMD-ClearMenuDay` |
| `discard_weekly_menu` | C | cardapio-semanal | adulto da família | — | simples | — | RF-ALI-CARDAPIO-020 | `CMD-DiscardWeeklyMenu` |
| `duplicate_meal` | C | cardapio-semanal | adulto da família | — | condicional | — | RF-ALI-CARDAPIO-010 | `CMD-DuplicateMeal` |
| `duplicate_weekly_menu` | C | cardapio-semanal | adulto da família | — | condicional | — | RF-ALI-CARDAPIO-012 | `CMD-DuplicateWeeklyMenu` |
| `generate_weekly_menu` | C | cardapio-semanal | adulto da família | — | condicional | — | RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-009, RF-ALI-RESTRICAO-004, RF-ALI-ALIMENTO-019, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-021 | `CMD-GenerateWeeklyMenu` |
| `update_menu_meal` | C | cardapio-semanal | adulto da família | — | condicional | — | RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-021 | `CMD-UpdateMenuMeal` |
| `get_food` | Q | catalogo-de-alimentos | qualquer membro da família | — | nenhuma | — | RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021 | `QRY-GetFood` |
| `lookup_food_by_barcode` | Q | catalogo-de-alimentos | qualquer membro da família | — | nenhuma | abrir leitor | RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-008, RF-ALI-DIARIO-004 | `QRY-LookupFoodByBarcode` |
| `search_foods` | Q | catalogo-de-alimentos | qualquer membro da família | — | nenhuma | — | RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-015 | `QRY-SearchFoods` |
| `add_food_measure` | C | catalogo-de-alimentos | adulto da família | — | nenhuma | — | RF-ALI-ALIMENTO-010 | `CMD-AddFoodMeasure` |
| `add_food_to_family_catalog` | C | catalogo-de-alimentos | adulto da família | — | nenhuma | — | RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-009 | `CMD-AddFoodToFamilyCatalog` |
| `create_composite_food` | C | catalogo-de-alimentos | adulto da família | — | nenhuma | — | RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-021 | `CMD-CreateCompositeFood` |
| `create_food` | C | catalogo-de-alimentos | adulto da família | — | nenhuma | — | RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-016, RF-ALI-RESTRICAO-006 | `CMD-CreateFood` |
| `delete_food` | C | catalogo-de-alimentos | adulto da família | — | simples | — | RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-009 | `CMD-DeleteFood` |
| `update_composite_food` | C | catalogo-de-alimentos | adulto da família | — | nenhuma | — | RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-021 | `CMD-UpdateCompositeFood` |
| `update_food` | C | catalogo-de-alimentos | adulto da família | — | nenhuma | — | RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013 | `CMD-UpdateFood` |
| `get_recipe` | Q | catalogo-de-receitas | qualquer membro da família | — | nenhuma | — | RF-ALI-RECEITA-002, RF-ALI-RECEITA-006, RF-ALI-RECEITA-009, RF-ALI-RECEITA-012 | `QRY-GetRecipe` |
| `search_recipes` | Q | catalogo-de-receitas | qualquer membro da família | — | nenhuma | — | RF-ALI-RECEITA-001 | `QRY-SearchRecipes` |
| `create_recipe` | C | catalogo-de-receitas | adulto da família | — | nenhuma | — | RF-ALI-RECEITA-003, RF-ALI-RECEITA-008, RF-ALI-RECEITA-012 | `CMD-CreateRecipe` |
| `delete_recipe` | C | catalogo-de-receitas | adulto da família | — | simples | — | RF-ALI-RECEITA-005 | `CMD-DeleteRecipe` |
| `update_recipe` | C | catalogo-de-receitas | adulto da família | — | nenhuma | — | RF-ALI-RECEITA-004, RF-ALI-RECEITA-008, RF-ALI-RECEITA-012 | `CMD-UpdateRecipe` |
| `get_food_diary` | Q | diario-alimentar | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-016, RF-ALI-ALIMENTO-019, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-CARDAPIO-021 | `QRY-GetFoodDiary` |
| `copy_diary_meal` | C | diario-alimentar | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-ALI-DIARIO-010 | `CMD-CopyDiaryMeal` |
| `delete_diary_entry` | C | diario-alimentar | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | — | simples | — | RF-ALI-DIARIO-008 | `CMD-DeleteDiaryEntry` |
| `log_food` | C | diario-alimentar | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-007, RF-ALI-DIARIO-015, RF-ALI-DIARIO-017, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019 | `CMD-LogFood` |
| `log_planned_meal` | C | diario-alimentar | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-ALI-DIARIO-006, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-CARDAPIO-021 | `CMD-LogPlannedMeal` |
| `set_favorite_item` | C | diario-alimentar | self; guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-ALI-DIARIO-009 | `CMD-SetFavoriteItem` |
| `update_diary_entry` | C | diario-alimentar | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | — | nenhuma | — | RF-ALI-DIARIO-008, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020 | `CMD-UpdateDiaryEntry` |
| `calculate_suggested_macro_targets` | Q | macros-por-membro | self; outro adulto da família; nunca para dependente | sim | nenhuma | — | RF-ALI-MACRO-010, RF-ALI-MACRO-012 | `QRY-CalculateSuggestedMacroTargets` |
| `get_member_macro_targets` | Q | macros-por-membro | self; outro adulto da família; guardian (dependente); dependent com conta (a própria) | sim | nenhuma | — | RF-ALI-MACRO-003, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-012, RF-ALI-MACRO-013 | `QRY-GetMemberMacroTargets` |
| `delete_member_macro_targets` | C | macros-por-membro | self; outro adulto da família (sem delegação); guardian (dependente) | sim | simples | — | RF-ALI-MACRO-005 | `CMD-DeleteMemberMacroTargets` |
| `set_member_macro_targets` | C | macros-por-membro | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (a própria) | sim | nenhuma | — | RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-004, RF-ALI-MACRO-006, RF-ALI-MACRO-009, RF-ALI-MACRO-011 | `CMD-SetMemberMacroTargets` |
| `get_dietary_restrictions` | Q | preferencias-e-restricoes | self; outro adulto da família; guardian (dependente); dependent com conta (as próprias) | sim | nenhuma | — | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003, RF-ALI-RESTRICAO-005 | `QRY-GetDietaryRestrictions` |
| `set_dietary_restrictions` | C | preferencias-e-restricoes | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (as próprias) | sim | simples | — | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003 | `CMD-SetDietaryRestrictions` |
| `set_food_allergens` | C | preferencias-e-restricoes | adulto da família | — | nenhuma | — | RF-ALI-RESTRICAO-006 | `CMD-SetFoodAllergens` |
<!-- /gerado:ferramentas:nutrition -->

**Sem ferramenta:** recentes e favoritos como lista (`QRY-ListRecentAndFavoriteItems`, usada só pela tela de registro); registro por foto do prato (backlog); leitura do código de barras pela câmera (ação do dispositivo, pelo botão "Abrir leitor"); apagar cardápios ou histórico em massa (`RN-IA-LIMITES-006`); editar o catálogo base (só operadores no backoffice, que não usam o assistente: `IA-P-12`).

**Pedidos para o cardápio:** `generate_weekly_menu` ganha os pedidos pontuais de `RF-IA-CARDAPIO-001` por um campo novo e opcional no contrato (`options.constraints`), proposto em `IA-P-15`.

## Catálogo — 03 Saúde e exercícios

Toda ferramenta com alvo usa, por padrão, o próprio usuário; adultos leem e alteram dados de saúde de outros adultos (`RN-IA-LIMITES-009`; decidido em 2026-12-07, PQ-028 e PQ-144); dependentes só pelo responsável.

<!-- gerado:ferramentas:health -->
| Ferramenta | Tipo | Capacidade | Quem pode usar | Alvo | Confirmação | Disp. | Requisitos | Contrato |
|---|---|---|---|---|---|---|---|---|
| `get_active_workout_session` | Q | execucao-de-treino | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-009 | `QRY-GetActiveWorkoutSession` |
| `discard_workout_session` | C | execucao-de-treino | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | simples | — | RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009 | `CMD-DiscardWorkoutSession` |
| `finish_workout_session` | C | execucao-de-treino | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | condicional | — | RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-008, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010 | `CMD-FinishWorkoutSession` |
| `log_workout_set` | C | execucao-de-treino | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | nenhuma | — | RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003 | `CMD-LogWorkoutSet` |
| `start_workout_session` | C | execucao-de-treino | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | abre a execução | RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-010 | `CMD-StartWorkoutSession` |
| `get_exercise` | Q | exercicios | qualquer membro da família | — | nenhuma | — | RF-SAU-EXERCICIO-002, RF-SAU-EXERCICIO-007 | `QRY-GetExercise` |
| `get_exercise_history` | Q | exercicios | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-EXERCICIO-005, RF-SAU-EXECUCAO-009 | `QRY-GetExerciseHistory` |
| `list_personal_records` | Q | exercicios | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-EXERCICIO-006, RF-SAU-EXECUCAO-007 | `QRY-ListPersonalRecords` |
| `search_exercises` | Q | exercicios | qualquer membro da família | sim | nenhuma | — | RF-SAU-EXERCICIO-001, RF-SAU-TREINO-014 | `QRY-SearchExercises` |
| `create_custom_exercise` | C | exercicios | adulto da família; dependent com conta | — | nenhuma | — | RF-SAU-EXERCICIO-003 | `CMD-CreateCustomExercise` |
| `delete_custom_exercise` | C | exercicios | adulto da família; dependent com conta (os que criou) | — | simples | — | RF-SAU-EXERCICIO-004 | `CMD-DeleteCustomExercise` |
| `set_exercise_video` | C | exercicios | adulto da família | — | nenhuma | — | RF-SAU-EXERCICIO-007 | `CMD-SetExerciseVideo` |
| `update_custom_exercise` | C | exercicios | adulto da família; dependent com conta (os que criou) | — | nenhuma | — | RF-SAU-EXERCICIO-004 | `CMD-UpdateCustomExercise` |
| `get_goal` | Q | objetivos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | nenhuma | — | RF-SAU-OBJETIVO-003 | `QRY-GetGoal` |
| `list_goals` | Q | objetivos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-007 | `QRY-ListGoals` |
| `create_goal` | C | objetivos | self; outro adulto da família; guardian (dependente); dependent com conta (os próprios) | sim | nenhuma | — | RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-007 | `CMD-CreateGoal` |
| `delete_goal` | C | objetivos | self; outro adulto da família; guardian (dependente) | — | condicional | — | RF-SAU-OBJETIVO-006 | `CMD-DeleteGoal` |
| `update_goal` | C | objetivos | self; outro adulto da família; guardian (dependente); dependent com conta (os próprios) | — | nenhuma | — | RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005 | `CMD-UpdateGoal` |
| `get_progress_history` | Q | progresso | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-PROGRESSO-002 | `QRY-GetProgressHistory` |
| `delete_progress_entry` | C | progresso | self; outro adulto da família; guardian (dependente). Dependente com conta não exclui | — | simples | — | RF-SAU-PROGRESSO-004 | `CMD-DeleteProgressEntry` |
| `record_body_assessment` | C | progresso | self; outro adulto da família; guardian (dependente); dependent com conta (o próprio) | sim | simples | — | RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008 | `CMD-RecordBodyAssessment` |
| `record_progress` | C | progresso | self; outro adulto da família; guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006 | `CMD-RecordProgress` |
| `update_progress_entry` | C | progresso | self; outro adulto da família; guardian (dependente). Dependente com conta não edita | — | nenhuma | — | RF-SAU-PROGRESSO-003 | `CMD-UpdateProgressEntry` |
| `get_training_defaults` | Q | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-019 | `QRY-GetTrainingDefaults` |
| `get_workout` | Q | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | nenhuma | — | RF-SAU-TREINO-002, RF-SAU-TREINO-011, RF-SAU-TREINO-015 | `QRY-GetWorkout` |
| `get_workout_plan` | Q | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-006, RF-SAU-TREINO-010 | `QRY-GetWorkoutPlan` |
| `list_workout_plans` | Q | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-018 | `QRY-ListWorkoutPlans` |
| `list_workouts` | Q | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-001, RF-SAU-TREINO-008 | `QRY-ListWorkouts` |
| `archive_workout_plan` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | simples | — | RF-SAU-TREINO-018 | `CMD-ArchiveWorkoutPlan` |
| `choose_workout_plan` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | simples | — | RF-SAU-TREINO-018 | `CMD-ChooseWorkoutPlan` |
| `copy_workout` | C | treinos | quem pode alterar o membro de origem e o de destino (RN-SAU-TREINO-016) | — | simples | — | RF-SAU-TREINO-016 | `CMD-CopyWorkout` |
| `create_workout` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-003, RF-SAU-TREINO-008, RF-SAU-TREINO-011, RF-SAU-TREINO-013, RF-SAU-TREINO-015 | `CMD-CreateWorkout` |
| `delete_workout` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | simples | — | RF-SAU-TREINO-005 | `CMD-DeleteWorkout` |
| `delete_workout_plan` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | simples | — | RF-SAU-TREINO-018 | `CMD-DeleteWorkoutPlan` |
| `log_workout_session` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-007 | `CMD-LogWorkoutSession` |
| `remove_workout_from_plan` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | simples | — | RF-SAU-TREINO-017 | `CMD-RemoveWorkoutFromPlan` |
| `set_training_defaults` | C | treinos | self; guardian (dependente, com ou sem conta). Outro adulto e o dependente com conta só leem (RN-SAU-TREINO-019) | sim | nenhuma | — | RF-SAU-TREINO-019 | `CMD-SetTrainingDefaults` |
| `set_workout_plan` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | sim | nenhuma | — | RF-SAU-TREINO-006, RF-SAU-TREINO-010 | `CMD-SetWorkoutPlan` |
| `update_workout` | C | treinos | self; outro adulto da família (RN-SAU-TREINO-002, sem delegação); guardian (dependente); dependent com conta (o próprio) | — | nenhuma | — | RF-SAU-TREINO-004, RF-SAU-TREINO-008, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-EXECUCAO-008 | `CMD-UpdateWorkout` |
<!-- /gerado:ferramentas:health -->

**Sem ferramenta:** corrigir e excluir sessões salvas e excluir avaliação corporal (pela tela de histórico, que mostra o que será perdido); rascunho da sessão guiada e resumo da sessão (só da tela de execução); excluir objetivos em massa (`RN-IA-LIMITES-006`); importar dados de balanças ou relógios (decidido em 2026-12-09, SAU-P-13); sugerir alvos como recomendação de saúde (`RF-IA-LIMITES-014`). Sugerir ou montar planos de treino é capacidade própria do assistente (`RF-IA-PLANOS-001`, decidido em 2026-12-09, SAU-P-14).

## Catálogo — 08 Tarefas e calendário

**Proposto em 2026-12-24**, com os schemas em [`codigo/contratos/planner`](../../../../codigo/contratos/planner/README.md). A tabela segue escrita à mão porque uma ferramenta daqui pode cobrir mais de um contrato (`complete_task` marca e desmarca), e o gerador ainda liga cada ferramenta a um só. Nada daqui entra no assistente antes do serviço.

| Ferramenta | Tipo | Capacidade | Quem pode usar | Confirmação | Requisitos | Contrato |
|---|---|---|---|---|---|---|
| `list_tasks` | Q | quadro-de-tarefas | qualquer membro (dependente: só as próprias e as livres) | nenhuma | RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-004, RF-TAR-QUADRO-009, RF-TAR-ROTINA-002, RF-TAR-CHORE-002, RF-TAR-CHORE-003 | `QRY-GetTaskBoard`, `QRY-GetTask`, `QRY-SearchTasks` |
| `complete_task` | C | quadro-de-tarefas | adulto; dependente com conta (as próprias e as livres) | nenhuma | RF-TAR-QUADRO-005, RF-TAR-QUADRO-009 | `CMD-CompleteTaskOccurrence`, `CMD-ReopenTaskOccurrence` |
| `skip_task` | C | quadro-de-tarefas | adulto | nenhuma | RF-TAR-QUADRO-006 | `CMD-SkipTaskOccurrence`, `CMD-UnskipTaskOccurrence` |
| `update_task` | C | quadro-de-tarefas | adulto | simples quando muda "esta e as próximas"; senão, nenhuma | RF-TAR-QUADRO-007 | `CMD-UpdateTask` |
| `delete_task` | C | quadro-de-tarefas | adulto | simples; reforçada em "excluir tudo" | RF-TAR-QUADRO-008 | `CMD-DeleteTask` |
| `create_routine` | C | rotinas | adulto | simples | RF-TAR-ROTINA-001, RF-TAR-ROTINA-003 | `CMD-CreateRoutine` |
| `create_chore` | C | tarefas-domesticas | adulto | simples | RF-TAR-CHORE-001, RF-TAR-CHORE-004, RF-TAR-CHORE-005, RF-TAR-CHORE-006, RF-TAR-CHORE-007, RF-TAR-LEMBRETE-002 | `CMD-CreateChore` |
| `claim_task` | C | tarefas-domesticas | adulto; dependente com conta | nenhuma | RF-TAR-CHORE-005 | `CMD-ClaimTaskOccurrence` |
| `list_task_templates` | Q | caixa-de-tarefas | adulto | nenhuma | RF-TAR-MODELO-002 | `QRY-ListTaskTemplates` |
| `create_task_from_template` | C | caixa-de-tarefas | adulto | simples | RF-TAR-MODELO-002 | `CMD-CreateRoutine`, `CMD-CreateChore` |
| `save_task_template` | C | caixa-de-tarefas | adulto | nenhuma | RF-TAR-MODELO-001 | `CMD-SaveTaskTemplate` |
| `get_stars` | Q | estrelas-e-recompensas | qualquer membro (dependente: só as próprias) | nenhuma | RF-TAR-ESTRELA-003 | `QRY-GetStars` |
| `list_rewards` | Q | estrelas-e-recompensas | qualquer membro (dependente: só as que valem para ele) | nenhuma | RF-TAR-ESTRELA-004 | `QRY-ListRewards` |
| `redeem_reward` | C | estrelas-e-recompensas | qualquer membro (dependente: só para si, vira pedido) | simples | RF-TAR-ESTRELA-005 | `CMD-RedeemReward` |
| `adjust_stars` | C | estrelas-e-recompensas | adulto | simples | RF-TAR-ESTRELA-006 | `CMD-AdjustStars` |
| `get_habit_progress` | Q | habitos-e-cronometro | qualquer membro (dependente: só as próprias) | nenhuma | RF-TAR-HABITO-001, RF-TAR-HABITO-002 | `QRY-GetHabitProgress` |
| `list_calendar_events` | Q | calendario-da-familia | qualquer membro (dependente: os próprios e os da família toda) | nenhuma | RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-007 | `QRY-ListCalendarEntries`, `QRY-GetEvent`, `QRY-SearchCalendar` |
| `create_event` | C | calendario-da-familia | adulto | simples | RF-TAR-CALENDARIO-002, RF-TAR-LEMBRETE-003 | `CMD-CreateEvent` |
| `update_event` | C | calendario-da-familia | adulto | simples | RF-TAR-CALENDARIO-003 | `CMD-UpdateEvent` |
| `delete_event` | C | calendario-da-familia | adulto | simples | RF-TAR-CALENDARIO-003 | `CMD-DeleteEvent` |

**Sem ferramenta:** conectar, escolher, reconectar e desconectar agendas (`CAP-TAR-AGENDA`), permissão e preferências de lembrete (`RF-TAR-LEMBRETE-001`, `-005`), filtros e camadas (escolhas do aparelho) mudar ou excluir modelos (`RF-TAR-MODELO-003`), cadastrar recompensas e decidir pedidos (`RF-TAR-ESTRELA-004`, `-005`) e o cronômetro (`RF-TAR-HABITO-004`).

## Catálogo — 00 Compartilhado e 07 Início

Nenhuma ferramenta própria. A ordem da navegação e os atalhos do Início são preferências da conta: o assistente as lê com `get_my_preferences` e as muda com `update_my_preferences`, da tabela do módulo 01 (ADR-0082 §4, `DEC-2201`). Trocar de destino e dispensar os primeiros passos são só da tela. O resumo do Início é montado das mesmas queries dos módulos 02 e 03, que o assistente já usa. O atalho do Início para o assistente é `RF-INI-RESUMO-005`.

## Catálogo — 05 Backoffice

**Nenhuma ferramenta.** Operadores do backoffice não usam o assistente (`IA-P-12`); ver `01-requisitos-funcionais/05-backoffice/capacidades/*/uso-via-assistente`. O assistente da família só **lê** o catálogo base pelas ferramentas de alimentos acima.

## Catálogo — 06 Landing page

**Nenhuma ferramenta** (proposto em 2026-12-08). A landing é pública e sem login: não há usuário autenticado cujas capacidades o assistente possa herdar (`RF-IA-LIMITES-001`, ADR-0017), e ela não opera dados da família. Os exemplos do assistente publicados na landing precisam corresponder a ferramentas deste catálogo em produção (`RN-LND-INICIO-011`, `RN-LND-RECURSOS-005`).
