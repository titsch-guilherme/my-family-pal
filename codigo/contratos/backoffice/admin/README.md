# contratos/backoffice/admin

JSON Schema (draft 2020-12) dos contratos administrativos `Admin<Nome>` de Backoffice (slug `backoffice`: operadores, clientes conectados e trilha), usados só pela API de gestão do backoffice (host `admin.<domínio>`; ADR-0061). Casa legível: [`catalogo-administrativo.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).

**Gerados** por [`_ferramentas/admin_contracts.py`](../../_ferramentas/admin_contracts.py): não edite à mão; mude o gerador e rode `generate`. Além de `x-contract`, cada schema traz `x-admin` (papéis, motivo, confirmação, passkey recente, dado sensível), `x-mcp` (ferramenta e anotações) e `x-assistant.exposed = false`. Validação: compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`).

| Contrato | O que faz | Ferramenta MCP | Requisitos |
|---|---|---|---|
| [`QRY-AdminGetMyOperator`](queries/AdminGetMyOperator.v1.json) | O operador do token: nome, papéis, métodos cadastrados e a validade da passkey recente; o frontend e o MCP montam a navegação e as ferramentas por ele. | `get_my_operator` | RF-BKO-ACESSO-003, RF-BKO-ACESSO-007, RF-BKO-MCP-003 |
| [`QRY-AdminListOperators`](queries/AdminListOperators.v1.json) | Operadores do ambiente, com papéis, métodos e situação. | `list_operators` | RF-BKO-ACESSO-006 |
| [`CMD-AdminInviteOperator`](commands/AdminInviteOperator.v1.json) | Convida um operador (e-mail do domínio da equipe, papel inicial); o convite vale 72 horas. O e-mail de um operador desativado o reativa, com o mesmo `operatorId`. | `invite_operator` | RF-BKO-ACESSO-006, RF-BKO-ACESSO-002 |
| [`CMD-AdminChangeOperatorRoles`](commands/AdminChangeOperatorRoles.v1.json) | Troca os papéis de um operador; vale na próxima chamada em todos os canais. Sempre resta um administrador da plataforma ativo. | `change_operator_roles` | RF-BKO-ACESSO-006, RF-BKO-ACESSO-007 |
| [`CMD-AdminDeactivateOperator`](commands/AdminDeactivateOperator.v1.json) | Desativa um operador: as sessões e os clientes dele são revogados agora; o histórico na trilha fica. | `deactivate_operator` | RF-BKO-ACESSO-006, RF-BKO-ACESSO-004, RF-BKO-MCP-007 |
| [`CMD-AdminResetOperatorFactors`](commands/AdminResetOperatorFactors.v1.json) | Redefine os métodos de um operador que perdeu os dois; gera um convite novo de 72 horas. | `reset_operator_factors` | RF-BKO-ACESSO-008, RF-BKO-ACESSO-004 |
| [`CMD-AdminSignOutEverywhere`](commands/AdminSignOutEverywhere.v1.json) | Sai de todos os aparelhos e clientes do próprio operador (revoga os tokens de renovação). | `sign_out_everywhere` | RF-BKO-ACESSO-005 |
| [`QRY-AdminGetActionRequest`](queries/AdminGetActionRequest.v1.json) | A ação que um cliente MCP pediu e que espera a passkey do próprio operador: cliente, operação, alvo, efeito e motivo. Pedido vencido, já usado ou de outro operador responde como inexistente. | — | RF-BKO-MCP-004, RF-BKO-ACESSO-004 |
| [`CMD-AdminApproveActionRequest`](commands/AdminApproveActionRequest.v1.json) | Aprova com a passkey uma ação pedida por um cliente MCP. Vale só para aquele pedido, uma vez, até ele vencer; quem executa é o cliente, ao confirmar de novo. | — | RF-BKO-MCP-004, RF-BKO-ACESSO-004 |
| [`QRY-AdminListConnectedClients`](queries/AdminListConnectedClients.v1.json) | Conexões de clientes (frontend, scripts, clientes MCP): do próprio operador; de todos, para o administrador da plataforma. | `list_connected_clients` | RF-BKO-MCP-007 |
| [`CMD-AdminRevokeConnectedClient`](commands/AdminRevokeConnectedClient.v1.json) | Revoga uma conexão de cliente (os próprios; de qualquer operador, para o administrador da plataforma). | `revoke_connected_client` | RF-BKO-MCP-007 |
| [`QRY-AdminListMyPasskeys`](queries/AdminListMyPasskeys.v1.json) | As passkeys do próprio operador: o nome que o login dá a cada uma e quando foi cadastrada, da mais nova para a mais antiga. | — | RF-BKO-ACESSO-008 |
| [`CMD-AdminRemoveMyPasskey`](commands/AdminRemoveMyPasskey.v1.json) | Remove uma passkey do próprio operador, que deixa de entrar na hora. A última não pode ser removida. | — | RF-BKO-ACESSO-008, RF-BKO-ACESSO-004 |
| [`QRY-AdminSearchAuditLog`](queries/AdminSearchAuditLog.v1.json) | Consulta a trilha por operador, alvo, operação, canal e período; Suporte e Curador veem só as próprias ações. A consulta também é registrada. | `search_audit_log` | RF-BKO-AUDIT-002, RF-BKO-AUDIT-001 |
| [`CMD-AdminExportAuditLog`](commands/AdminExportAuditLog.v1.json) | Gera um CSV com os eventos do filtro, para baixar; a exportação também entra na trilha. | `export_audit_log` | RF-BKO-AUDIT-002, RF-BKO-MCP-006 |
