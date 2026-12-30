---
id: CODIGO-CONTRATOS-FAMILY
status: proposto
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md, ADR-0018]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# contratos/family

JSON Schema (draft 2020-12) dos commands, queries e eventos do `servico-identidade-familia` (slug `family`, rotas `/api/family/v1/...`). Casa legível: [`catalogo-identidade-familia.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md); divergência entre os dois é defeito.

- **Commands** (`commands/<Nome>.v1.json`): schema do corpo do `POST`. Campos desconhecidos são rejeitados (`additionalProperties: false`). `x-contract` traz rota, autorização, eventos e requisitos; `x-assistant` traz `exposed`, `tool`, `confirmation` (`none`/`simple`/`reinforced`) e `description`, que alimentam o catálogo de ferramentas do assistente.
- **Queries** (`queries/<Nome>.v1.json`): `params` (query string) e `result` (corpo da resposta).
- **Eventos** (`events/<Nome>.v1.json`): schema do campo `data` do envelope CloudEvents 1.0 (`type` = `mfp.family.<Nome>.v1`).
- Termo do domínio: **dependente** (`kind=dependent`), renomeado de "menor" na revisão r01 do módulo 01 (2026-12-08).
- Validação: os 48 schemas compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`), o mesmo validador do `@mfp/service-kit`. Gerar tipos a partir deles é pendência do ADR-0018.

| Contrato | O que faz | Ferramenta do assistente | Requisitos |
|---|---|---|---|
| [`CMD-AcceptInvite`](commands/AcceptInvite.v1.json) | Aceita um convite (entrar na família ou vincular a conta a um dependente). | não exposto | RF-IDF-CONVITE-010, RF-IDF-CONVITE-012, RF-IDF-CONVITE-013, RF-IDF-CONVITE-014 |
| [`CMD-AddDependent`](commands/AddDependent.v1.json) | Cria o perfil de um dependente (membro sem maioridade legal), ativo e sem conta. | add_dependent_member | RF-IDF-MEMBRO-001 |
| [`CMD-ChangeMemberRole`](commands/ChangeMemberRole.v1.json) | Promove ou retira o papel de administrador de um adulto ativo. | promote_member_to_admin, revoke_admin_role | RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005 |
| [`CMD-ConvertDependentToAdult`](commands/ConvertDependentToAdult.v1.json) | Converte o perfil de dependente com conta vinculada em adulto (irreversível). | convert_dependent_to_adult | RF-IDF-MEMBRO-007 |
| [`CMD-CreateAccountLinkInvite`](commands/CreateAccountLinkInvite.v1.json) | Cria o convite de vínculo de conta Google para um dependente sem conta. Publica também EVT-InviteExpired, quando o convite anterior já venceu. | create_dependent_link_invite | RF-IDF-MEMBRO-004, RF-IDF-CONVITE-014 |
| [`CMD-CreateFamily`](commands/CreateFamily.v1.json) | Cria a primeira família do usuário. | não exposto | RF-IDF-FAMILIA-001 |
| [`CMD-CreateTestAccount`](commands/CreateTestAccount.v1.json) | Cria uma conta de teste E2E com senha (só onde a infraestrutura liga, nunca em prod; chave de teste). | não exposto | RF-IDF-TESTE-001, RF-IDF-TESTE-003 |
| [`CMD-CreateInvite`](commands/CreateInvite.v1.json) | Cria o convite de adulto e o membro pendente; devolve o link para o compartilhamento nativo. | create_invite | RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-015 |
| [`CMD-DeleteTestAccount`](commands/DeleteTestAccount.v1.json) | Apaga uma conta de teste E2E e os dados dela (idempotente; chave de teste). | não exposto | RF-IDF-TESTE-004 |
| [`CMD-SetTestAccountMcpAccess`](commands/SetTestAccountMcpAccess.v1.json) | Libera ou retira o MCP para membros de uma conta de teste E2E (chave de teste; nunca em prod). | não exposto | RF-IA-MCP-009 |
| [`CMD-DeleteUserAccount`](commands/DeleteUserAccount.v1.json) | Exclui a conta do próprio usuário (exige reautenticação recente). | não exposto | RF-IDF-AUTH-010 |
| [`CMD-ExpireInvite`](commands/ExpireInvite.v1.json) | Marca um convite como expirado (agendador). | não exposto | RF-IDF-CONVITE-005 |
| [`CMD-LeaveFamily`](commands/LeaveFamily.v1.json) | O próprio adulto sai da família (exclui a família se for o único adulto ativo). | leave_family | RF-IDF-FAMILIA-008, RF-IDF-CONVITE-013 |
| [`CMD-RegisterUserAccount`](commands/RegisterUserAccount.v1.json) | Registra a conta do usuário no primeiro login, depois do aceite dos termos (`termsVersion`; nome, e-mail e foto vêm do token). | não exposto | RF-IDF-AUTH-003, RF-IDF-AUTH-004, RF-IDF-AUTH-011 |
| [`CMD-RemoveMember`](commands/RemoveMember.v1.json) | Remove um membro da família. | remove_member | RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007 |
| [`CMD-RenameFamily`](commands/RenameFamily.v1.json) | Altera o nome da família. | rename_family | RF-IDF-FAMILIA-003 |
| [`CMD-RenewInvite`](commands/RenewInvite.v1.json) | Gera um novo convite para um pendente com convite expirado. Publica também EVT-InviteExpired, quando o convite anterior já venceu. | renew_invite | RF-IDF-CONVITE-008 |
| [`CMD-RevokeInvite`](commands/RevokeInvite.v1.json) | Cancela um convite aberto (join: remove o pendente; link: o dependente volta a sem conta). Só o convite mais recente da pessoa pode ser cancelado; os anteriores são recusados. | cancel_invite | RF-IDF-CONVITE-007 |
| [`CMD-UnlinkAccountFromMember`](commands/UnlinkAccountFromMember.v1.json) | Desfaz o vínculo da conta Google de um dependente. | unlink_dependent_account | RF-IDF-MEMBRO-006 |
| [`CMD-UpdateMemberProfile`](commands/UpdateMemberProfile.v1.json) | Altera o nome de exibição de um membro. | update_member_name | RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-009 |
| [`CMD-UpdateMyPreferences`](commands/UpdateMyPreferences.v1.json) | Grava preferências do próprio usuário (ordem da navegação, atalhos do Início, primeiros passos, avisos dispensados, idioma, unidades e recorde da sequência); vale a mais recente por campo (ADR-0070, ADR-0082) e, no recorde, o maior valor (INI-P-21). | `update_my_preferences` (só as próprias, sem confirmação; ADR-0082 §4) | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PAINEL-008, RF-APP-NAV-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012 |
| [`CMD-AcceptMcpNotice`](commands/AcceptMcpNotice.v1.json) | Aceita o aviso do MCP, com a versão do texto (ADR-0084). | não exposto | RF-IA-MCP-003 |
| [`CMD-WithdrawMcpNotice`](commands/WithdrawMcpNotice.v1.json) | Retira o aceite e desconecta todos os clientes de IA. | não exposto | RF-IA-MCP-003 |
| [`CMD-AllowMcpClient`](commands/AllowMcpClient.v1.json) | Permite um cliente de IA que pediu para usar a conta. | não exposto | RF-IA-MCP-010 |
| [`CMD-RefuseMcpClient`](commands/RefuseMcpClient.v1.json) | Recusa um cliente de IA que pediu para usar a conta. | não exposto | RF-IA-MCP-010 |
| [`CMD-DisconnectMcpClient`](commands/DisconnectMcpClient.v1.json) | Desconecta um cliente de IA. | não exposto | RF-IA-MCP-007 |
| [`QRY-GetFamily`](queries/GetFamily.v1.json) | Nome, administradores e contagem de membros. | get_family | RF-IDF-FAMILIA-002 |
| [`QRY-GetFeatureFlags`](queries/GetFeatureFlags.v1.json) | Flags do catálogo marcadas para clientes, avaliadas no servidor (pública). | não exposto | RF-IDF-TESTE-002 |
| [`QRY-GetInvitePreview`](queries/GetInvitePreview.v1.json) | Resumo público do convite; a mesma resposta para expirado, usado, cancelado ou inexistente. | não exposto | RF-IDF-CONVITE-004, RF-IDF-CONVITE-009, RF-IDF-CONVITE-011 |
| [`QRY-GetInviteShareLink`](queries/GetInviteShareLink.v1.json) | Link vigente de um convite válido, para compartilhar de novo sem mudar a validade. | share_invite_again | RF-IDF-CONVITE-006 |
| [`QRY-GetMemberProfile`](queries/GetMemberProfile.v1.json) | Perfil de um membro (sem dados de saúde). | get_member_profile | RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-008 |
| [`QRY-GetMyContext`](queries/GetMyContext.v1.json) | Contexto do usuário: conta, família, papel e dependentes sob sua responsabilidade. | get_current_user_context | RF-IDF-AUTH-003, RF-IDF-AUTH-005, RF-IDF-AUTH-009, RF-IA-CONVERSA-003 |
| [`QRY-GetMyPreferences`](queries/GetMyPreferences.v1.json) | Preferências do próprio usuário, com o momento de cada uma (ADR-0070, ADR-0082). | `get_my_preferences` | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PAINEL-008, RF-APP-NAV-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012 |
| [`QRY-GetMyMcpAccess`](queries/GetMyMcpAccess.v1.json) | Situação do MCP para a própria pessoa: liberação, endereço, aviso e clientes conectados (ADR-0084). | não exposto | RF-IA-MCP-001, RF-IA-MCP-002, RF-IA-MCP-003, RF-IA-MCP-007 |
| [`QRY-ListFamilyMembers`](queries/ListFamilyMembers.v1.json) | Membros da família (pendentes só para admin). | list_family_members | RF-IDF-FAMILIA-002, RF-IDF-CONVITE-003 |
| [`QRY-ListPendingInvites`](queries/ListPendingInvites.v1.json) | Convites abertos e expirados de pendentes, um convite por pessoa, o mais recente (sem o token). | list_pending_invites | RF-IDF-CONVITE-003 |
| [`EVT-AccountLinkedToMember`](events/AccountLinkedToMember.v1.json) | Conta Google vinculada ao perfil do dependente. Schema do campo `data` do envelope. | — | RF-IDF-MEMBRO-004, RF-IDF-CONVITE-014 |
| [`EVT-AccountUnlinkedFromMember`](events/AccountUnlinkedFromMember.v1.json) | Vínculo de conta desfeito. Schema do campo `data` do envelope. | — | RF-IDF-MEMBRO-006 |
| [`EVT-DependentAdded`](events/DependentAdded.v1.json) | Perfil de dependente criado. Schema do campo `data` do envelope. | — | RF-IDF-MEMBRO-001 |
| [`EVT-DependentConvertedToAdult`](events/DependentConvertedToAdult.v1.json) | Dependente convertido em adulto. Schema do campo `data` do envelope. | — | RF-IDF-MEMBRO-007 |
| [`EVT-FamilyCreated`](events/FamilyCreated.v1.json) | Família criada. Schema do campo `data` do envelope. | — | RF-IDF-FAMILIA-001 |
| [`EVT-FamilyDeleted`](events/FamilyDeleted.v1.json) | Família excluída (único adulto ativo saiu ou excluiu a conta). Schema do campo `data` do envelope. | — | RF-IDF-FAMILIA-008, RF-IDF-AUTH-010 |
| [`EVT-FamilyRenamed`](events/FamilyRenamed.v1.json) | Nome da família alterado. Schema do campo `data` do envelope. | — | RF-IDF-FAMILIA-003 |
| [`EVT-InviteAccepted`](events/InviteAccepted.v1.json) | Convite aceito. Schema do campo `data` do envelope. | — | RF-IDF-CONVITE-010 |
| [`EVT-InviteCreated`](events/InviteCreated.v1.json) | Convite gerado ou renovado. Schema do campo `data` do envelope. | — | RF-IDF-CONVITE-002, RF-IDF-CONVITE-008, RF-IDF-CONVITE-014 |
| [`EVT-InviteExpired`](events/InviteExpired.v1.json) | Convite vencido. Schema do campo `data` do envelope. | — | RF-IDF-CONVITE-005 |
| [`EVT-InviteRevoked`](events/InviteRevoked.v1.json) | Convite cancelado. Schema do campo `data` do envelope. | — | RF-IDF-CONVITE-007 |
| [`EVT-MemberJoined`](events/MemberJoined.v1.json) | Membro passou a ativo. Schema do campo `data` do envelope. | — | RF-IDF-MEMBRO-001, RF-IDF-CONVITE-010, RF-IDF-FAMILIA-001 |
| [`EVT-MemberLeft`](events/MemberLeft.v1.json) | Adulto saiu da família. Schema do campo `data` do envelope. | — | RF-IDF-FAMILIA-008, RF-IDF-AUTH-010 |
| [`EVT-MemberProfileUpdated`](events/MemberProfileUpdated.v1.json) | Perfil alterado (sem dados sensíveis). Schema do campo `data` do envelope. | — | RF-IDF-MEMBRO-009 |
| [`EVT-MemberRemoved`](events/MemberRemoved.v1.json) | Membro removido por administrador ou responsável. Schema do campo `data` do envelope. | — | RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007 |
| [`EVT-MemberRoleChanged`](events/MemberRoleChanged.v1.json) | Papel alterado. Schema do campo `data` do envelope. | — | RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005 |
| [`EVT-UserAccountDeleted`](events/UserAccountDeleted.v1.json) | Conta excluída. Schema do campo `data` do envelope. | — | RF-IDF-AUTH-010 |
| [`EVT-UserAccountRegistered`](events/UserAccountRegistered.v1.json) | Conta registrada no primeiro login. Schema do campo `data` do envelope. | — | RF-IDF-AUTH-004 |
| [`EVT-UserPreferencesUpdated`](events/UserPreferencesUpdated.v1.json) | Preferências do usuário alteradas (só os nomes dos campos). | — | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-APP-NAV-010 |
| [`EVT-McpNoticeAccepted`](events/McpNoticeAccepted.v1.json) | Membro aceitou o aviso do MCP. Schema do campo `data` do envelope. | — | RF-IA-MCP-003 |
| [`EVT-McpNoticeWithdrawn`](events/McpNoticeWithdrawn.v1.json) | Membro retirou o aceite. Schema do campo `data` do envelope. | — | RF-IA-MCP-003 |
| [`EVT-McpClientAllowed`](events/McpClientAllowed.v1.json) | A pessoa permitiu um cliente de IA. Sem o nome dele nem o conteúdo pedido. Schema do campo `data` do envelope. | — | RF-IA-MCP-010 |
| [`EVT-McpClientConnected`](events/McpClientConnected.v1.json) | Cliente de IA fez a primeira chamada depois de um login, sem o token nem o conteúdo pedido. Schema do campo `data` do envelope. | — | RF-IA-MCP-007 |
| [`EVT-McpClientDisconnected`](events/McpClientDisconnected.v1.json) | Cliente de IA desconectado. Schema do campo `data` do envelope. | — | RF-IA-MCP-003, RF-IA-MCP-007 |
| [`EVT-UserTermsAccepted`](events/UserTermsAccepted.v1.json) | Conta existente aceitou a versão vigente dos Termos de Uso e da Política de Privacidade (nova versão pede novo aceite). Schema do campo `data` do envelope. | — | RF-IDF-AUTH-011 |
