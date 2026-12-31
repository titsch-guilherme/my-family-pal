---
id: ARQ-CATALOGO-ADMINISTRATIVO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md, 03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md, 03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia, servico-alimentacao, servico-saude, api-agente, codigo/contratos]
atualizado: 2026-12-23
---

# Catálogo administrativo (API de gestão do backoffice)

Commands, queries e eventos `Admin<Nome>` da API de gestão do módulo `01-requisitos-funcionais/05-backoffice` (aprovado na r01, design aprovado na r02). É a **única fonte** das operações do backoffice ([ADR-0061](../02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) item 1): o `web-admin-app` e o `mcp-backoffice` só chamam estas rotas, e o documento OpenAPI (`/api/docs`) e as ferramentas MCP ([ADR-0062](../02-decisoes-adr/0062-servidor-mcp-do-backoffice.md)) são gerados dos schemas.

Convenções gerais (envelope, versionamento, idempotência, erros): [`README.md`](README.md); a seção 2.2 de lá define o formato das rotas administrativas. Este arquivo junta num lugar só o "catálogo administrativo" de cada serviço que o ADR-0061 prevê, em vez de acrescentar uma seção a cada catálogo de serviço (o de identidade e família já foi aprovado e o de alimentação ainda está em revisão; ver ponto 1 abaixo).

Schemas executáveis (JSON Schema 2020-12): `codigo/contratos/<serviço>/admin/{commands,queries,events}/`. As tabelas das seções por serviço, os schemas e a coluna "Contratos" da matriz de rastreabilidade (linhas `RF-BKO-*`) são **gerados** por [`codigo/contratos/_ferramentas/admin_contracts.py`](../../../codigo/contratos/_ferramentas/admin_contracts.py); editar à mão é defeito. `admin_contracts.py check` falha quando algum deles está desatualizado, inclusive quando um contrato público espelhado mudou.

## Regras comuns

### Rotas e identidade

- **Rotas:** `GET https://admin.<domínio>/api/<serviço>/v1/queries/Admin<Nome>` e `POST .../commands/Admin<Nome>`, na HTTP API administrativa (autorizador do pool do backoffice, [ADR-0060](../02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md)). Nenhuma rota administrativa existe na API pública, e o token do pool das famílias é recusado aqui (`RN-BKO-API-001`).
- **Quem chama:** sempre um operador, com o token do próprio cliente (frontend 15 minutos, API e MCP 60 minutos; `RN-BKO-ACESSO-004`). Não há chave fixa nem conta de serviço.
- **Papéis:** `platform-admin` (Administrador da plataforma), `support` (Suporte), `catalog-curator` (Curador de catálogo) e `read-only` (Leitura), lidos do grupo do pool. A coluna "Papéis" de cada tabela é a política do handler, **reverificada em toda chamada** (`RN-BKO-ACESSO-007`); esconder no frontend ou no MCP é conveniência.
- **Envelope:** o command e os eventos que ele gera levam `actor.type = operator`, `actor.operatorId`, `actor.channel` (`web`, `api`, `mcp`) e `actor.clientId` (ADR-0061 item 3). As projeções lidas pelo app mostram "Equipe My Family Pal" como autor (`RN-BKO-API-004`).

### Motivo, dado sensível e confirmação

- **Motivo (`reason`):** objeto `{category, text}` (categoria `support`, `privacy`, `abuse`, `data-correction` ou `other`, e até 200 caracteres). Obrigatório em toda operação sobre uma família, usuário ou membro (`RN-BKO-VISAO-002`, `RN-BKO-API-002`); nas queries vai no cabeçalho `X-Mfp-Admin-Params` (ver abaixo), nunca na query string. Sem motivo: `400 reason_required`. O texto vai só para a trilha, nunca para logs nem telemetria.
- **Termo de busca e motivo fora da URL:** o `term` das buscas e o `reason` das queries vão no cabeçalho `X-Mfp-Admin-Params`, um JSON em base64url com esses campos (`{"term":"marina@exemplo.com","reason":{"category":"support","text":"caso 1234"}}`), validado com as mesmas regras de `params`. A URL entra nos logs do CloudFront e do WAF, no histórico do navegador e nos traces (X-Ray, RUM); o cabeçalho não, e o WAF do host `admin.` o redige nos próprios logs. Cada schema lista esses campos em `x-contract.headerParams`. Valor na query string é recusado com `400 sensitive_param_in_url` (code review cr01, BKO-007; `RN-BKO-VISAO-001`, `RN-BKO-AUDIT-002`, `RNF-ADMIN-PRIV-002`).
- **Dado sensível:** queries marcadas "sensível" devolvem `{"hidden": true, "reveal": {...}}` no lugar do resultado enquanto o operador não tiver revelação ativa para o membro (`CMD-AdminRevealSensitiveData`, 30 minutos, todos os canais). Commands que alteram dado sensível ("exige revelação") respondem `403 sensitive_not_revealed` sem ela (`RN-BKO-VISAO-005`, ADR-0061 item 4).
- **Duas etapas (`dryRun` e `confirmationId`):** todo command com confirmação "duas etapas" aceita `dryRun: true`, que não executa e devolve a prévia (efeito em linguagem simples, alvo, contagens, `confirmationId` de uso único válido por 5 minutos, preso ao operador e aos mesmos parâmetros). A API exige o `confirmationId` para executar **em todos os canais** (DEC-181): sem ele, `400 confirmation_required`; vencido, já usado ou de outros parâmetros, `409 confirmation_mismatch`. O schema expressa a regra (`if dryRun` / `else required confirmationId`), e o handler a reverifica. Isso cumpre o `RN-BKO-MCP-004` sem lógica de negócio no servidor MCP. O frontend faz as duas chamadas numa única interação: ao abrir a confirmação junto do botão (`RN-BKO-ACAO-001`) pede a prévia com `dryRun`, mostra o efeito e, no "Confirmar", executa com o `confirmationId` recebido; o "Desfazer" segue o mesmo caminho. Scripts da API fazem o mesmo.
- **Prévia do lote:** nos lotes do catálogo base a primeira etapa é a prévia do próprio lote (`CMD-AdminSubmitCatalogBatch` ou `CMD-AdminUndoCatalogBatch`), e a segunda é `CMD-AdminApplyCatalogBatch` com o id dela (`RN-BKO-CATBASE-006`).
- **Passkey recente:** commands marcados "+ passkey" exigem passkey usada nos últimos 5 minutos (claim `auth_time` e método do token); sem ela, `401 reauth_required` com o endereço da reautenticação no navegador (`RN-BKO-ACESSO-005`, `RN-BKO-USOIA-002`).

### Repetição, limites, erros e listas

- **Idempotência:** `Idempotency-Key` obrigatório em todo command, por operador, por 24 horas (README seção 6; `RN-BKO-API-006`). A mesma tentativa de clique reusa a chave (`RN-BKO-ACAO-001`).
- **Limites:** 20 chamadas por segundo e 10.000 por dia por operador, somando API, frontend e MCP; acima, `429` com `Retry-After` (`RN-BKO-API-006`, `RN-BKO-MCP-008`).
- **Erros:** RFC 9457 (README seção 2.1), com `code` estável. Códigos próprios da API de gestão:

| Status | `code` | Quando |
|---|---|---|
| 400 | `reason_required` | Operação sobre família, usuário ou membro sem motivo |
| 400 | `sensitive_param_in_url` | `term` ou `reason` na query string em vez do cabeçalho `X-Mfp-Admin-Params` |
| 400 | `confirmation_required` | Command de duas etapas executado sem `confirmationId`, em qualquer canal |
| 401 | `reauth_required` | Ação com passkey sem passkey nos últimos 5 minutos |
| 403 | `operator_inactive` | Sessão válida de quem não é operador ativo (convite pendente ou conta desativada) |
| 403 | `role_not_allowed` | Papel do operador não permite a operação |
| 403 | `sensitive_not_revealed` | Alteração de dado sensível sem revelação ativa |
| 409 | `confirmation_mismatch` | `confirmationId` vencido, já usado ou de outros parâmetros |
| 409 | `batch_preview_expired` | Aplicar uma prévia de lote com mais de 24 horas |
| 409 | `batch_undo_expired` | Desfazer um lote aplicado há mais de 30 dias |
| 422 | `last_platform_admin` | Tirar o papel ou desativar o último administrador da plataforma ativo |
| 422 | (o mesmo do app) | Regra de domínio violada num espelho, com o mesmo código que o app recebe (`RN-BKO-API-003`) |
| 429 | `rate_limited` | Acima dos limites por operador |

- **Listas:** cursor opaco (`cursor` e `nextCursor`), até 100 itens por página (a busca de contas, até 20; `RN-BKO-VISAO-001`, `RN-BKO-MCP-006`). Relatórios e exportações voltam como `download` (link de curta duração), nunca no corpo.

### Espelhos, auditoria e versão

- **Espelho administrativo:** os contratos "espelho de" copiam o corpo (ou os parâmetros e o resultado) do contrato público e acrescentam `reason` e a confirmação; o handler chama o **mesmo caso de uso** do app com a política de operador (ADR-0061 item 2). Por isso as validações, recálculos, códigos de erro e eventos são os do contrato público. A cópia é feita pelo gerador, e `check` acusa divergência.
- **Auditoria:** todo handler grava o registro de auditoria (`RN-BKO-AUDIT-002`: operador, papel, canal, cliente, operação, alvo, motivo, resultado e código, correlação) no armazenamento imutável da conta de segurança, inclusive leituras e recusas (`RN-BKO-AUDIT-001`). Os registros não levam valores de dado sensível. O termo de uma busca fica só na trilha (`RN-BKO-VISAO-001`): nunca nos logs nem na telemetria.
- **MCP:** cada contrato tem uma ferramenta (`x-mcp.tool`), com as anotações de leitura e de destrutiva do schema; o servidor filtra a lista pelos papéis que `AdminGetMyOperator` devolve, e não pelos do token (`RN-BKO-MCP-002`, `-003`, `DEC-1469`). O teste de paridade compara este catálogo com a lista de ferramentas. Os contratos não são ferramentas do assistente da família (`x-assistant.exposed = false`).
- **Versão:** mudança incompatível cria `v2` no caminho; a `v1` continua por 90 dias com o cabeçalho `Deprecation` (`RN-BKO-API-005`).

## Mudanças em relação ao que já estava escrito

- `QRY-AdminSearchFamilies`, citado como exemplo provisório no README do `web-admin-app`, virou `QRY-AdminSearchAccounts`, que busca usuários e famílias juntos, como pedem o `RF-BKO-VISAO-001` e a tela 2 Busca.
- `CMD-AdminPromoteMember` é o espelho de `CMD-ChangeMemberRole` (o catálogo público não tem `CMD-PromoteMember`); o Desfazer chama o mesmo command com `role = member`.
- Entraram operações que os requisitos e o design pedem, mas que ainda não tinham nome: `QRY-AdminGetMyOperator` (operador do token, para a navegação e a lista de ferramentas), `QRY-AdminGetUserDataExport` (estado e link da exportação), `CMD-AdminCreateCatalogBatchUpload` (envio de arquivo grande, ADR-0061 item 6), `QRY-AdminListCatalogBatches` (lista da tela 6 Lotes) e as leituras espelhadas de que as escritas espelhadas precisam (receita, alimento, metas, restrições, diário, treinos, objetivos, progresso e avaliações).

## Contratos por serviço

<!-- admin-contracts:begin -->

### `servico-identidade-familia` (slug `family`)

Schemas: [`codigo/contratos/family/admin/`](../../../codigo/contratos/family/admin/README.md).

#### Commands

| ID | Papéis | Entrada principal | Eventos | Confirmação | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-AdminRevealSensitiveData` | Admin da plataforma, Suporte | `familyId`, `memberId` | `EVT-SensitiveDataRevealed` | duas etapas | `reveal_sensitive_data` | RF-BKO-VISAO-005, RF-BKO-MCP-005 |
| `CMD-AdminBlockUser` | Admin da plataforma, Suporte | `userId` | `EVT-UserBlocked` | duas etapas | `block_user` | RF-BKO-ACAO-001, RF-BKO-API-006 |
| `CMD-AdminUnblockUser` | Admin da plataforma, Suporte | `userId` | `EVT-UserUnblocked` | duas etapas | `unblock_user` | RF-BKO-ACAO-001, RF-BKO-ACAO-009, RF-BKO-API-006 |
| `CMD-AdminBlockFamily` | Admin da plataforma, Suporte | `familyId` | `EVT-FamilyBlocked` | duas etapas | `block_family` | RF-BKO-ACAO-002, RF-BKO-API-006 |
| `CMD-AdminUnblockFamily` | Admin da plataforma, Suporte | `familyId` | `EVT-FamilyUnblocked` | duas etapas | `unblock_family` | RF-BKO-ACAO-002, RF-BKO-ACAO-009, RF-BKO-API-006 |
| `CMD-AdminEndUserSessions` | Admin da plataforma, Suporte | `userId` | `EVT-UserSessionsEnded` | duas etapas | `end_user_sessions` | RF-BKO-ACAO-003, RF-BKO-API-006 |
| `CMD-AdminExportUserData` | Admin da plataforma | `userId`, `privacyRequest` | `EVT-UserDataExportRequested` | duas etapas | `export_user_data` | RF-BKO-ACAO-007, RF-BKO-API-006 |
| `CMD-AdminRevokeInvite` (espelho de `CMD-RevokeInvite`) | Admin da plataforma, Suporte | `familyId`, `inviteId` | `EVT-InviteRevoked` | duas etapas | `cancel_invite` | RF-BKO-ACAO-004, RF-BKO-API-006 |
| `CMD-AdminPromoteMember` (espelho de `CMD-ChangeMemberRole`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `role` | `EVT-MemberRoleChanged` | duas etapas | `promote_member` | RF-BKO-ACAO-005, RF-BKO-ACAO-009, RF-BKO-API-006 |
| `CMD-AdminDemoteMember` (espelho de `CMD-ChangeMemberRole`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `role` | `EVT-MemberRoleChanged` | duas etapas | `demote_member` | RF-BKO-ACAO-005, RF-BKO-ACAO-009, RF-BKO-API-006 |
| `CMD-AdminRemoveMember` (espelho de `CMD-RemoveMember`) | Admin da plataforma, Suporte | `familyId`, `memberId` | `EVT-MemberRemoved` | duas etapas + passkey | `remove_member` | RF-BKO-ACAO-006, RF-BKO-API-006, RF-BKO-ACESSO-004 |
| `CMD-AdminDeleteUserAccount` (espelho de `CMD-DeleteUserAccount`) | Admin da plataforma | `userId`, `privacyRequest` | `EVT-MemberLeft`, `EVT-FamilyDeleted`, `EVT-UserAccountDeleted` | duas etapas + passkey | `delete_user_account` | RF-BKO-ACAO-008, RF-BKO-API-006, RF-BKO-ACESSO-004 |
| `CMD-AdminGrantMemberMcpAccess` | Admin da plataforma | `familyId`, `memberId` | `EVT-MemberMcpAccessGranted` | duas etapas + passkey | `grant_member_mcp_access` | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002 |
| `CMD-AdminRevokeMemberMcpAccess` | Admin da plataforma | `familyId`, `memberId` | `EVT-MemberMcpAccessRevoked` | duas etapas | `revoke_member_mcp_access` | RF-BKO-MCPMEM-002 |

#### Queries

| ID | Papéis | Parâmetros | Motivo | Sensível | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `QRY-AdminSearchAccounts` | Admin da plataforma, Suporte, Leitura | `term`, `kind`, `status`, `cursor` | não | não | `search_accounts` | RF-BKO-VISAO-001, RF-BKO-API-002 |
| `QRY-AdminGetUser` | Admin da plataforma, Suporte, Leitura | `userId` | sim | não | `get_user` | RF-BKO-VISAO-002, RF-BKO-API-002 |
| `QRY-AdminGetFamily` | Admin da plataforma, Suporte, Leitura | `familyId` | sim | não | `get_family` | RF-BKO-VISAO-003, RF-BKO-API-002 |
| `QRY-AdminGetFamilyTimeline` | Admin da plataforma, Suporte, Leitura | `familyId`, `userId`, `types`, `cursor` | sim | não | `get_family_timeline` | RF-BKO-VISAO-006 |
| `QRY-AdminGetUserDataExport` | Admin da plataforma | `exportId` | sim | não | `get_user_data_export` | RF-BKO-ACAO-007, RF-BKO-MCP-006 |
| `QRY-AdminListMemberMcpAccess` | Admin da plataforma, Suporte, Leitura | `memberId`, `userId`, `cursor` | não | não | `list_member_mcp_access` | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-003 |

#### Eventos

| ID | Fato | Dados | Consumidores | Requisitos |
|---|---|---|---|---|
| `EVT-MemberMcpAccessGranted` | MCP liberado para um membro. | `familyId`, `memberId`, `userId` | projeções | RF-BKO-MCPMEM-001 |
| `EVT-MemberMcpAccessRevoked` | MCP retirado de um membro, por um operador ou pelo sistema (saída, remoção, exclusão ou bloqueio da conta; nesse caso `actor.type = system`). | `familyId`, `memberId`, `userId`, `cause` | projeções | RF-BKO-MCPMEM-002 |
| `EVT-UserBlocked` | Usuário bloqueado por um operador: os serviços recusam o token dele e o app mostra a conta bloqueada. Com `familyId` e `memberId` quando ele está numa família. | `userId`, `familyId`, `memberId` | servico-alimentacao, servico-saude, servico-tarefas-e-calendario | RF-BKO-ACAO-001 |
| `EVT-UserUnblocked` | Usuário desbloqueado. Com `familyId` e `memberId` quando ele está numa família. | `userId`, `familyId`, `memberId` | servico-alimentacao, servico-saude, servico-tarefas-e-calendario | RF-BKO-ACAO-001 |
| `EVT-UserSessionsEnded` | Um operador encerrou as sessões do usuário: a ficha deixa de mostrar as que estavam abertas. | `userId` | projeções | RF-BKO-ACAO-003 |
| `EVT-FamilyBlocked` | Família bloqueada por um operador. | `familyId` | servico-alimentacao, servico-saude, servico-tarefas-e-calendario | RF-BKO-ACAO-002 |
| `EVT-FamilyUnblocked` | Família desbloqueada. | `familyId` | servico-alimentacao, servico-saude, servico-tarefas-e-calendario | RF-BKO-ACAO-002 |
| `EVT-SensitiveDataRevealed` | Revelação de dados sensíveis de um membro para um operador, com a validade; os outros serviços guardam a cópia até vencer (ADR-0061 item 4). | `familyId`, `memberId`, `operatorId`, `revealedUntil` | servico-alimentacao, servico-saude | RF-BKO-VISAO-005 |
| `EVT-UserDataExportRequested` | Exportação de dados pedida: cada serviço grava a sua parte no local da exportação. | `exportId`, `userId` | servico-alimentacao, servico-saude, servico-tarefas-e-calendario, servico-notificacoes, api-agente | RF-BKO-ACAO-007 |

### `servico-alimentacao` (slug `nutrition`)

Schemas: [`codigo/contratos/nutrition/admin/`](../../../codigo/contratos/nutrition/admin/README.md).

#### Commands

| ID | Papéis | Entrada principal | Eventos | Confirmação | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-AdminGenerateWeeklyMenu` (espelho de `CMD-GenerateWeeklyMenu`) | Admin da plataforma, Suporte | `familyId`, `weekStart`, `replaceExisting`, `options`, `locale`, `plan` | `EVT-WeeklyMenuGenerated` | duas etapas | `admin_generate_weekly_menu` | RF-BKO-API-003 |
| `CMD-AdminUpdateMenuMeal` (espelho de `CMD-UpdateMenuMeal`) | Admin da plataforma, Suporte | `familyId`, `menuId`, `date`, `meal`, `recipeId`, `items`, `servings`, `itemAmounts`, `ingredientAmounts`, `recalculate`, `locale`, `leftoverOf` | `EVT-WeeklyMenuUpdated` | duas etapas | `admin_update_menu_meal` | RF-BKO-API-003 |
| `CMD-AdminCreateRecipe` (espelho de `CMD-CreateRecipe`) | Admin da plataforma, Suporte | `familyId`, `name`, `servings`, `meals`, `ingredients`, `instructions`, `prepMinutes`, `locale` | `EVT-RecipeCreated` | duas etapas | `admin_create_recipe` | RF-BKO-API-004 |
| `CMD-AdminUpdateRecipe` (espelho de `CMD-UpdateRecipe`) | Admin da plataforma, Suporte | `familyId`, `recipeId`, `name`, `servings`, `meals`, `ingredients`, `instructions`, `prepMinutes`, `locale` | `EVT-RecipeUpdated` | duas etapas | `admin_update_recipe` | RF-BKO-API-004 |
| `CMD-AdminDeleteRecipe` (espelho de `CMD-DeleteRecipe`) | Admin da plataforma, Suporte | `familyId`, `recipeId` | `EVT-RecipeDeleted` | duas etapas | `admin_delete_recipe` | RF-BKO-API-004 |
| `CMD-AdminCreateFood` (espelho de `CMD-CreateFood`) | Admin da plataforma, Suporte | `familyId`, `name`, `brand`, `barcode`, `state`, `category`, `basis`, `values`, `nutrients`, `measures`, `allergens`, `notForDiets` | `EVT-FoodCreated` | duas etapas | `admin_create_food` | RF-BKO-API-005 |
| `CMD-AdminUpdateFood` (espelho de `CMD-UpdateFood`) | Admin da plataforma, Suporte | `familyId`, `foodId`, `name`, `brand`, `category`, `values`, `nutrients`, `measures` | `EVT-FoodUpdated` | duas etapas | `admin_update_food` | RF-BKO-API-005 |
| `CMD-AdminDeleteFood` (espelho de `CMD-DeleteFood`) | Admin da plataforma, Suporte | `familyId`, `foodId` | `EVT-FoodDeleted` | duas etapas | `admin_delete_food` | RF-BKO-API-005 |
| `CMD-AdminSetMemberMacroTargets` (espelho de `CMD-SetMemberMacroTargets`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `targets` | `EVT-MacroTargetsSet` | duas etapas; exige revelação | `admin_set_member_macro_targets` | RF-BKO-API-005 |
| `CMD-AdminSetDietaryRestrictions` (espelho de `CMD-SetDietaryRestrictions`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `diet`, `restrictions` | `EVT-DietaryRestrictionsSet` | duas etapas; exige revelação | `admin_set_dietary_restrictions` | RF-BKO-API-005 |
| `CMD-AdminExportBaseFoods` | Admin da plataforma, Suporte, Curador, Leitura | `term`, `status`, `verified`, `origin`, `category` | — | nenhuma | `export_base_catalog` | RF-BKO-CATBASE-001 |
| `CMD-AdminUpdateBaseFood` | Admin da plataforma, Curador | `baseFoodId`, `expectedVersion`, `changes`, `labelChecked` | `EVT-BaseFoodChanged` | duas etapas | `update_base_food` | RF-BKO-CATBASE-005, RF-BKO-CATBASE-004, RF-BKO-CATBASE-008 |
| `CMD-AdminCreateCatalogBatchUpload` | Admin da plataforma, Curador | `fileName`, `contentType`, `sizeBytes` | — | nenhuma | `create_catalog_batch_upload` | RF-BKO-CATBASE-002 |
| `CMD-AdminSubmitCatalogBatch` | Admin da plataforma, Curador | `uploadId`, `lines` | — | prévia do lote | `submit_catalog_batch` | RF-BKO-CATBASE-002, RF-BKO-CATBASE-004, RF-BKO-MCP-006 |
| `CMD-AdminApplyCatalogBatch` | Admin da plataforma, Curador | `batchId` | `EVT-BaseFoodChanged`, `EVT-CatalogBatchApplied` | prévia do lote | `apply_catalog_batch` | RF-BKO-CATBASE-003, RF-BKO-CATBASE-004 |
| `CMD-AdminUndoCatalogBatch` | Admin da plataforma, Curador | `batchId` | — | prévia do lote | `undo_catalog_batch` | RF-BKO-CATBASE-007 |
| `CMD-AdminReviewFoodSuggestions` | Admin da plataforma, Curador | `decisions` | `EVT-BaseFoodChanged` | duas etapas | `review_food_suggestions` | RF-BKO-CATBASE-006 |

#### Queries

| ID | Papéis | Parâmetros | Motivo | Sensível | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `QRY-AdminGetMemberData` | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId` | sim | não | `get_member_data (module = nutrition)` | RF-BKO-VISAO-004, RF-BKO-API-002 |
| `QRY-AdminGetWeeklyMenu` (espelho de `QRY-GetWeeklyMenu`) | Admin da plataforma, Suporte, Leitura | `familyId`, `weekStart`, `date`, `versions` | sim | não | `admin_get_weekly_menu` | RF-BKO-API-003 |
| `QRY-AdminSearchRecipes` (espelho de `QRY-SearchRecipes`) | Admin da plataforma, Suporte, Leitura | `familyId`, `text`, `meal`, `cursor`, `versions` | sim | não | `admin_search_recipes` | RF-BKO-API-004 |
| `QRY-AdminGetRecipe` (espelho de `QRY-GetRecipe`) | Admin da plataforma, Suporte, Leitura | `familyId`, `recipeId`, `minVersion`, `versions` | sim | não | `admin_get_recipe` | RF-BKO-API-004 |
| `QRY-AdminSearchFoods` (espelho de `QRY-SearchFoods`) | Admin da plataforma, Suporte, Leitura | `familyId`, `text`, `category`, `cursor`, `locale`, `versions` | sim | não | `admin_search_foods` | RF-BKO-API-005 |
| `QRY-AdminGetFood` (espelho de `QRY-GetFood`) | Admin da plataforma, Suporte, Leitura | `familyId`, `foodId`, `locale`, `minVersion`, `versions` | sim | não | `admin_get_food` | RF-BKO-API-005 |
| `QRY-AdminGetMemberMacroTargets` (espelho de `QRY-GetMemberMacroTargets`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `includeHistory`, `locale`, `minVersion`, `versions` | sim | sim | `admin_get_member_macro_targets` | RF-BKO-API-005 |
| `QRY-AdminGetDietaryRestrictions` (espelho de `QRY-GetDietaryRestrictions`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `minVersion`, `versions` | sim | sim | `admin_get_dietary_restrictions` | RF-BKO-API-005 |
| `QRY-AdminGetFoodDiary` (espelho de `QRY-GetFoodDiary`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `date`, `versions` | sim | sim | `admin_get_food_diary` | RF-BKO-API-005 |
| `QRY-AdminSearchBaseFoods` | Admin da plataforma, Suporte, Curador, Leitura | `term`, `status`, `verified`, `origin`, `category`, `cursor`, `limit` | não | não | `search_base_catalog` | RF-BKO-CATBASE-001 |
| `QRY-AdminGetBaseFood` | Admin da plataforma, Suporte, Curador, Leitura | `baseFoodId`, `cursor` | não | não | `get_base_food` | RF-BKO-CATBASE-001, RF-BKO-CATBASE-008 |
| `QRY-AdminListCatalogBatches` | Admin da plataforma, Curador, Leitura | `state`, `cursor` | não | não | `list_catalog_batches` | RF-BKO-CATBASE-003, RF-BKO-CATBASE-008 |
| `QRY-AdminGetCatalogBatch` | Admin da plataforma, Curador, Leitura | `batchId`, `lines`, `cursor` | não | não | `get_catalog_batch` | RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-008, RF-BKO-MCP-006 |
| `QRY-AdminListFoodSuggestions` | Admin da plataforma, Curador | `cursor` | não | não | `list_food_suggestions` | RF-BKO-CATBASE-006 |

#### Eventos

| ID | Fato | Dados | Consumidores | Requisitos |
|---|---|---|---|---|
| `EVT-BaseFoodChanged` | Item do catálogo base criado, corrigido, desativado, reativado ou verificado (nova versão); receitas que usam o item recalculam. | `baseFoodId`, `version`, `change`, `batchId` | servico-alimentacao (busca e recálculo de receitas) | RF-BKO-CATBASE-005 |
| `EVT-CatalogBatchApplied` | Lote do catálogo base terminou de aplicar (inclui o lote inverso do desfazer). | `batchId`, `kind`, `applied`, `skipped` | servico-alimentacao (relatório do lote) | RF-BKO-CATBASE-003, RF-BKO-CATBASE-007 |

### `servico-saude` (slug `health`)

Schemas: [`codigo/contratos/health/admin/`](../../../codigo/contratos/health/admin/README.md).

#### Commands

| ID | Papéis | Entrada principal | Eventos | Confirmação | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-AdminCreateWorkout` (espelho de `CMD-CreateWorkout`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `name`, `estimatedMinutes`, `exercises`, `placement` | `EVT-WorkoutCreated`, `EVT-WorkoutPlanSet` | duas etapas; exige revelação | `admin_create_workout` | RF-BKO-API-009 |
| `CMD-AdminUpdateWorkout` (espelho de `CMD-UpdateWorkout`) | Admin da plataforma, Suporte | `familyId`, `workoutId`, `name`, `estimatedMinutes`, `exercises` | `EVT-WorkoutUpdated` | duas etapas; exige revelação | `admin_update_workout` | RF-BKO-API-009 |
| `CMD-AdminDeleteWorkout` (espelho de `CMD-DeleteWorkout`) | Admin da plataforma, Suporte | `familyId`, `workoutId` | `EVT-WorkoutDeleted` | duas etapas; exige revelação | `admin_delete_workout` | RF-BKO-API-009 |
| `CMD-AdminSetWorkoutPlan` (espelho de `CMD-SetWorkoutPlan`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `planId`, `plan` | `EVT-WorkoutPlanSet` | duas etapas; exige revelação | `admin_set_workout_plan` | RF-BKO-API-009 |
| `CMD-AdminCreateGoal` (espelho de `CMD-CreateGoal`) | Admin da plataforma, Suporte | `familyId`, `memberId`, `type`, `measureId`, `performanceName`, `unit`, `title`, `initialValue`, `targetValue`, `deadline` | `EVT-GoalCreated`, `EVT-ProgressRecorded` | duas etapas; exige revelação | `admin_create_goal` | RF-BKO-API-009 |
| `CMD-AdminUpdateGoal` (espelho de `CMD-UpdateGoal`) | Admin da plataforma, Suporte | `familyId`, `goalId`, `title`, `targetValue`, `deadline`, `status` | `EVT-GoalUpdated` | duas etapas; exige revelação | `admin_update_goal` | RF-BKO-API-009 |
| `CMD-AdminDeleteGoal` (espelho de `CMD-DeleteGoal`) | Admin da plataforma, Suporte | `familyId`, `goalId` | `EVT-GoalDeleted` | duas etapas; exige revelação | `admin_delete_goal` | RF-BKO-API-009 |

#### Queries

| ID | Papéis | Parâmetros | Motivo | Sensível | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `QRY-AdminGetMemberData` | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId` | sim | não | `get_member_data (module = health)` | RF-BKO-VISAO-004, RF-BKO-API-002 |
| `QRY-AdminListWorkouts` (espelho de `QRY-ListWorkouts`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `limit`, `nextToken`, `versions` | sim | sim | `admin_list_workouts` | RF-BKO-API-009 |
| `QRY-AdminGetWorkout` (espelho de `QRY-GetWorkout`) | Admin da plataforma, Suporte, Leitura | `familyId`, `workoutId`, `minVersion`, `versions` | sim | sim | `admin_get_workout` | RF-BKO-API-009 |
| `QRY-AdminGetWorkoutPlan` (espelho de `QRY-GetWorkoutPlan`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `versions` | sim | sim | `admin_get_workout_plan` | RF-BKO-API-009 |
| `QRY-AdminListGoals` (espelho de `QRY-ListGoals`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `status`, `versions` | sim | sim | `admin_list_goals` | RF-BKO-API-009 |
| `QRY-AdminGetGoal` (espelho de `QRY-GetGoal`) | Admin da plataforma, Suporte, Leitura | `familyId`, `goalId`, `minVersion`, `versions` | sim | sim | `admin_get_goal` | RF-BKO-API-009 |
| `QRY-AdminGetProgressHistory` (espelho de `QRY-GetProgressHistory`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `goalId`, `measureId`, `performanceName`, `from`, `to`, `versions` | sim | sim | `admin_get_progress_history` | RF-BKO-API-009 |
| `QRY-AdminListBodyAssessments` (espelho de `QRY-ListBodyAssessments`) | Admin da plataforma, Suporte, Leitura | `familyId`, `memberId`, `versions` | sim | sim | `admin_list_body_assessments` | RF-BKO-API-009 |

### `api-agente` (slug `agent`)

Schemas: [`codigo/contratos/agent/admin/`](../../../codigo/contratos/agent/admin/README.md).

#### Commands

| ID | Papéis | Entrada principal | Eventos | Confirmação | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-AdminSetAssistantMonthlyCap` | Admin da plataforma | `monthlyCapUsd` | — | duas etapas + passkey | `set_assistant_monthly_cap` | RF-BKO-USOIA-002 |
| `CMD-AdminSetFamilyAssistantCapException` | Admin da plataforma | `familyId`, `familyName`, `monthlyCapUsd`, `until` | — | duas etapas + passkey | `set_family_assistant_cap_exception` | RF-BKO-USOIA-003 |
| `CMD-AdminRemoveFamilyAssistantCapException` | Admin da plataforma | `familyId` | — | duas etapas | `remove_family_assistant_cap_exception` | RF-BKO-USOIA-003 |
| `CMD-AdminSetAssistantRequestLimits` | Admin da plataforma | `limits` | — | duas etapas + passkey | `set_assistant_request_limits` | RF-BKO-USOIA-004 |
| `CMD-AdminSuspendAssistant` | Admin da plataforma | `scope`, `familyId`, `familyName`, `userId`, `userName`, `until` | — | duas etapas + passkey | `suspend_assistant` | RF-BKO-USOIA-007 |
| `CMD-AdminResumeAssistant` | Admin da plataforma | `scope`, `familyId`, `userId` | — | duas etapas + passkey | `resume_assistant` | RF-BKO-USOIA-007 |
| `CMD-AdminSetToolConfirmationOverride` | Admin da plataforma | `tool`, `level`, `until` | — | duas etapas + passkey | `set_tool_confirmation_override` | RF-BKO-USOIA-008 |
| `CMD-AdminRemoveToolConfirmationOverride` | Admin da plataforma | `tool` | — | duas etapas + passkey | `remove_tool_confirmation_override` | RF-BKO-USOIA-008 |

#### Queries

| ID | Papéis | Parâmetros | Motivo | Sensível | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `QRY-AdminGetAssistantUsageSettings` | Admin da plataforma, Suporte, Leitura | `cursor` | não | não | `get_assistant_usage_settings` | RF-BKO-USOIA-001 |
| `QRY-AdminGetAssistantUsage` | Admin da plataforma, Suporte, Leitura | `familyId`, `month`, `cursor` | opcional | não | `get_assistant_usage` | RF-BKO-USOIA-005 |
| `QRY-AdminListAssistantSettingChanges` | Admin da plataforma, Suporte, Leitura | `cursor` | não | não | `list_assistant_setting_changes` | RF-BKO-USOIA-006 |
| `QRY-AdminListAssistantControls` | Admin da plataforma, Suporte, Leitura | `familyId`, `cursor` | não | não | `list_assistant_controls` | RF-BKO-USOIA-007, RF-BKO-USOIA-008 |

### Backoffice (slug `backoffice`: operadores, clientes conectados e trilha)

Schemas: [`codigo/contratos/backoffice/admin/`](../../../codigo/contratos/backoffice/admin/README.md).

#### Commands

| ID | Papéis | Entrada principal | Eventos | Confirmação | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-AdminInviteOperator` | Admin da plataforma | `email`, `name`, `roles` | — | duas etapas + passkey | `invite_operator` | RF-BKO-ACESSO-006, RF-BKO-ACESSO-002 |
| `CMD-AdminChangeOperatorRoles` | Admin da plataforma | `operatorId`, `roles` | — | duas etapas + passkey | `change_operator_roles` | RF-BKO-ACESSO-006, RF-BKO-ACESSO-007 |
| `CMD-AdminDeactivateOperator` | Admin da plataforma | `operatorId` | — | duas etapas + passkey | `deactivate_operator` | RF-BKO-ACESSO-006, RF-BKO-ACESSO-004, RF-BKO-MCP-007 |
| `CMD-AdminResetOperatorFactors` | Admin da plataforma | `operatorId` | — | duas etapas + passkey | `reset_operator_factors` | RF-BKO-ACESSO-008, RF-BKO-ACESSO-004 |
| `CMD-AdminSignOutEverywhere` | Admin da plataforma, Suporte, Curador, Leitura | — | — | duas etapas | `sign_out_everywhere` | RF-BKO-ACESSO-005 |
| `CMD-AdminApproveActionRequest` | Admin da plataforma, Suporte, Curador, Leitura | `requestId` | — | nenhuma + passkey | — (só o painel) | RF-BKO-MCP-004, RF-BKO-ACESSO-004 |
| `CMD-AdminRevokeConnectedClient` | Admin da plataforma, Suporte, Curador, Leitura | `connectionId` | — | duas etapas | `revoke_connected_client` | RF-BKO-MCP-007 |
| `CMD-AdminRemoveMyPasskey` | Admin da plataforma, Suporte, Curador, Leitura | `passkeyId` | — | duas etapas + passkey | — (só o painel) | RF-BKO-ACESSO-008, RF-BKO-ACESSO-004 |
| `CMD-AdminExportAuditLog` | Admin da plataforma | `filter` | — | duas etapas | `export_audit_log` | RF-BKO-AUDIT-002, RF-BKO-MCP-006 |

#### Queries

| ID | Papéis | Parâmetros | Motivo | Sensível | Ferramenta MCP | Requisitos |
|---|---|---|---|---|---|---|
| `QRY-AdminGetMyOperator` | Admin da plataforma, Suporte, Curador, Leitura | — | não | não | `get_my_operator` | RF-BKO-ACESSO-003, RF-BKO-ACESSO-007, RF-BKO-MCP-003 |
| `QRY-AdminListOperators` | Admin da plataforma | `status`, `cursor` | não | não | `list_operators` | RF-BKO-ACESSO-006 |
| `QRY-AdminGetActionRequest` | Admin da plataforma, Suporte, Curador, Leitura | `requestId` | não | não | — (só o painel) | RF-BKO-MCP-004, RF-BKO-ACESSO-004 |
| `QRY-AdminListConnectedClients` | Admin da plataforma, Suporte, Curador, Leitura | `operatorId`, `cursor` | não | não | `list_connected_clients` | RF-BKO-MCP-007 |
| `QRY-AdminListMyPasskeys` | Admin da plataforma, Suporte, Curador, Leitura | — | não | não | — (só o painel) | RF-BKO-ACESSO-008 |
| `QRY-AdminSearchAuditLog` | Admin da plataforma, Suporte, Curador, Leitura | `operatorId`, `targetId`, `operation`, `channel`, `onlyActions`, `from`, `to`, `cursor` | não | não | `search_audit_log` | RF-BKO-AUDIT-002, RF-BKO-AUDIT-001 |

<!-- admin-contracts:end -->

## Operadores de teste, só em dev

Fora da API administrativa: sem login, com a chave de teste do E2E em `x-mfp-test-key`, e só onde `testAccounts` está ligado na infraestrutura (nunca em `prod`; `DEC-1205`). Schemas: [`codigo/contratos/backoffice/commands/`](../../../codigo/contratos/backoffice/commands/). Sem evento e sem ferramenta MCP.

| ID | Entrada principal | Requisitos |
|---|---|---|
| `CMD-CreateTestOperator` | `password` (provisória), `name`, `roles`; o e-mail é gerado pelo servidor | RF-BKO-ACESSO-009 |
| `CMD-DeleteTestOperator` | `email`, só de operador de teste | RF-BKO-ACESSO-009 |

## Pontos decididos

Guilherme confirmou os pontos 1, 2, 3 e 5 como propostos e mudou o 4 (2026-12-13, DEC-181).
Os pontos 1, 2 e 3 também foram aprovados para o ADR-0061 (2026-12-14, DEC-182) e viraram o [ADR-0069](../02-decisoes-adr/0069-catalogo-administrativo-unico-funcoes-do-backoffice-e-espelho-gerado.md), que complementa o ADR-0061.


1. **Um arquivo em vez de uma seção por catálogo de serviço** (confirmado). O ADR-0061 fala em "seção nova 'catálogo administrativo' por serviço". Este arquivo cumpre isso com uma seção por serviço num lugar só, sem reabrir o catálogo de identidade e família (aprovado). Decidido: fica assim (ADR-0069).
2. **Slug `backoffice` para operadores, clientes conectados e trilha** (confirmado). Essas operações não pertencem a nenhum serviço de domínio: operadores e clientes ficam no pool do backoffice (Cognito) e a trilha na conta de segurança. Decidido: funções próprias da HTTP API administrativa sob `/api/backoffice/v1/...`, que não escrevem em tabela de nenhum serviço (compatível com a alternativa rejeitada do ADR-0061).
3. **Espelho gerado** (confirmado). Responde a pergunta 1 do ADR-0061 ("espelho escrito por serviço ou gerado com `x-admin-mirror`"): gerado por cópia do contrato público, com `x-contract.mirrorOf`, e conferido por `admin_contracts.py check`.
4. **`confirmationId` obrigatório em todos os canais** (decidido diferente da proposta). A proposta era exigir só no MCP; a decisão é que a API faça o enforcement mesmo para o frontend, que obtém a prévia e executa numa única interação (seção "Motivo, dado sensível e confirmação").
5. **Leituras espelhadas além das listadas no `RF-BKO-API-*`** (confirmado). O requisito cita as escritas (e `QRY-GetWeeklyMenu`, `QRY-SearchRecipes`, `QRY-GetWorkoutPlan`); as leituras de receita, alimento, metas, restrições, diário, objetivos, progresso e avaliações entraram porque a ficha e as escritas dependem delas.
