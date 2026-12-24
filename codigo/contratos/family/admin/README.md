# contratos/family/admin

JSON Schema (draft 2020-12) dos contratos administrativos `Admin<Nome>` de `servico-identidade-familia` (slug `family`), usados só pela API de gestão do backoffice (host `admin.<domínio>`; ADR-0061). Casa legível: [`catalogo-administrativo.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).

**Gerados** por [`_ferramentas/admin_contracts.py`](../../_ferramentas/admin_contracts.py): não edite à mão; mude o gerador e rode `generate`. Além de `x-contract`, cada schema traz `x-admin` (papéis, motivo, confirmação, passkey recente, dado sensível), `x-mcp` (ferramenta e anotações) e `x-assistant.exposed = false`. Validação: compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`).

| Contrato | O que faz | Ferramenta MCP | Requisitos |
|---|---|---|---|
| [`QRY-AdminSearchAccounts`](queries/AdminSearchAccounts.v1.json) | Busca usuários e famílias por e-mail exato, identificador ou parte do nome (mínimo de 3 letras); até 20 por página. O termo vai só para a trilha. | `search_accounts` | RF-BKO-VISAO-001, RF-BKO-API-002 |
| [`QRY-AdminGetUser`](queries/AdminGetUser.v1.json) | Ficha do usuário: conta, família e papel, estado e sessões ativas (tipo de aparelho e último uso, sem IP completo). | `get_user` | RF-BKO-VISAO-002, RF-BKO-API-002 |
| [`QRY-AdminGetFamily`](queries/AdminGetFamily.v1.json) | Ficha da família: estado, membros (tipo, papel, situação, conta vinculada, responsáveis) e convites pendentes, sem o link. | `get_family` | RF-BKO-VISAO-003, RF-BKO-API-002 |
| [`QRY-AdminGetFamilyTimeline`](queries/AdminGetFamilyTimeline.v1.json) | Linha do tempo da família e das contas: eventos dos três serviços e ações da equipe, do mais recente, sem valores sensíveis; últimos 12 meses. | `get_family_timeline` | RF-BKO-VISAO-006 |
| [`CMD-AdminRevealSensitiveData`](commands/AdminRevealSensitiveData.v1.json) | Revela por 30 minutos, para o operador, os dados sensíveis de um membro (saúde ou dependente), em todos os canais. | `reveal_sensitive_data` | RF-BKO-VISAO-005, RF-BKO-MCP-005 |
| [`CMD-AdminBlockUser`](commands/AdminBlockUser.v1.json) | Bloqueia o usuário: encerra as sessões e impede novo login; nenhum dado muda. | `block_user` | RF-BKO-ACAO-001, RF-BKO-API-006 |
| [`CMD-AdminUnblockUser`](commands/AdminUnblockUser.v1.json) | Desbloqueia o usuário (também é o Desfazer do bloqueio). | `unblock_user` | RF-BKO-ACAO-001, RF-BKO-ACAO-009, RF-BKO-API-006 |
| [`CMD-AdminBlockFamily`](commands/AdminBlockFamily.v1.json) | Bloqueia a família: os adultos perdem o acesso e convites não podem ser aceitos; nenhum dado muda. | `block_family` | RF-BKO-ACAO-002, RF-BKO-API-006 |
| [`CMD-AdminUnblockFamily`](commands/AdminUnblockFamily.v1.json) | Desbloqueia a família (também é o Desfazer do bloqueio). | `unblock_family` | RF-BKO-ACAO-002, RF-BKO-ACAO-009, RF-BKO-API-006 |
| [`CMD-AdminEndUserSessions`](commands/AdminEndUserSessions.v1.json) | Encerra todas as sessões do usuário (o usuário entra de novo). | `end_user_sessions` | RF-BKO-ACAO-003, RF-BKO-API-006 |
| [`CMD-AdminExportUserData`](commands/AdminExportUserData.v1.json) | Pedido do titular: gera o arquivo legível por máquina com os dados do usuário em todos os serviços, disponível por 7 dias só para quem o gerou. | `export_user_data` | RF-BKO-ACAO-007, RF-BKO-API-006 |
| [`QRY-AdminGetUserDataExport`](queries/AdminGetUserDataExport.v1.json) | Estado da exportação e o link de download (só para quem a gerou, por 7 dias). | `get_user_data_export` | RF-BKO-ACAO-007, RF-BKO-MCP-006 |
| [`CMD-AdminRevokeInvite`](commands/AdminRevokeInvite.v1.json) | Espelho de `CMD-RevokeInvite`. Cancela um convite pendente (o link deixa de valer). | `cancel_invite` | RF-BKO-ACAO-004, RF-BKO-API-006 |
| [`CMD-AdminPromoteMember`](commands/AdminPromoteMember.v1.json) | Espelho de `CMD-ChangeMemberRole`. Torna um adulto ativo administrador da família. Usa o caso de uso de `CMD-ChangeMemberRole` com `role` fixo em `admin`; o Desfazer é `CMD-AdminDemoteMember`. | `promote_member` | RF-BKO-ACAO-005, RF-BKO-ACAO-009, RF-BKO-API-006 |
| [`CMD-AdminDemoteMember`](commands/AdminDemoteMember.v1.json) | Espelho de `CMD-ChangeMemberRole`. Desfaz a promoção: o administrador volta a membro. Usa o caso de uso de `CMD-ChangeMemberRole` com `role` fixo em `member` (não rebaixa o último administrador). | `demote_member` | RF-BKO-ACAO-005, RF-BKO-ACAO-009, RF-BKO-API-006 |
| [`CMD-AdminRemoveMember`](commands/AdminRemoveMember.v1.json) | Espelho de `CMD-RemoveMember`. Remove um membro da família com as regras do módulo 01 (não remove o último administrador). | `remove_member` | RF-BKO-ACAO-006, RF-BKO-API-006, RF-BKO-ACESSO-004 |
| [`CMD-AdminDeleteUserAccount`](commands/AdminDeleteUserAccount.v1.json) | Espelho de `CMD-DeleteUserAccount`. Pedido do titular: exclui a conta com as regras do módulo 01 (`RN-IDF-AUTH-010`); os dados pessoais são apagados em todos os serviços. | `delete_user_account` | RF-BKO-ACAO-008, RF-BKO-API-006, RF-BKO-ACESSO-004 |
| [`QRY-AdminListMemberMcpAccess`](queries/AdminListMemberMcpAccess.v1.json) | Membros com o MCP liberado: família, quem liberou, quando e o último uso, sem o que cada um pediu. Com `memberId`, só aquele membro, liberado ou não, com o histórico de liberações e retiradas. | `list_member_mcp_access` | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-003 |
| [`CMD-AdminGrantMemberMcpAccess`](commands/AdminGrantMemberMcpAccess.v1.json) | Libera o MCP para um único membro: adulto ativo com conta. Dependente, membro pendente e conta bloqueada são recusados (ADR-0084). | `grant_member_mcp_access` | RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002 |
| [`CMD-AdminRevokeMemberMcpAccess`](commands/AdminRevokeMemberMcpAccess.v1.json) | Retira o MCP de um membro e desconecta todos os clientes dele; vale na chamada seguinte. Liberar de novo exige conectar outra vez. | `revoke_member_mcp_access` | RF-BKO-MCPMEM-002 |
| [`EVT-MemberMcpAccessGranted`](events/MemberMcpAccessGranted.v1.json) | MCP liberado para um membro. | — | RF-BKO-MCPMEM-001 |
| [`EVT-MemberMcpAccessRevoked`](events/MemberMcpAccessRevoked.v1.json) | MCP retirado de um membro, por um operador ou pelo sistema (saída, remoção, exclusão ou bloqueio da conta; nesse caso `actor.type = system`). | — | RF-BKO-MCPMEM-002 |
| [`EVT-UserBlocked`](events/UserBlocked.v1.json) | Usuário bloqueado por um operador: os serviços recusam o token dele e o app mostra a conta bloqueada. | — | RF-BKO-ACAO-001 |
| [`EVT-UserUnblocked`](events/UserUnblocked.v1.json) | Usuário desbloqueado. | — | RF-BKO-ACAO-001 |
| [`EVT-UserSessionsEnded`](events/UserSessionsEnded.v1.json) | Um operador encerrou as sessões do usuário: a ficha deixa de mostrar as que estavam abertas. | — | RF-BKO-ACAO-003 |
| [`EVT-FamilyBlocked`](events/FamilyBlocked.v1.json) | Família bloqueada por um operador. | — | RF-BKO-ACAO-002 |
| [`EVT-FamilyUnblocked`](events/FamilyUnblocked.v1.json) | Família desbloqueada. | — | RF-BKO-ACAO-002 |
| [`EVT-SensitiveDataRevealed`](events/SensitiveDataRevealed.v1.json) | Revelação de dados sensíveis de um membro para um operador, com a validade; os outros serviços guardam a cópia até vencer (ADR-0061 item 4). | — | RF-BKO-VISAO-005 |
| [`EVT-UserDataExportRequested`](events/UserDataExportRequested.v1.json) | Exportação de dados pedida: cada serviço grava a sua parte no local da exportação. | — | RF-BKO-ACAO-007 |
