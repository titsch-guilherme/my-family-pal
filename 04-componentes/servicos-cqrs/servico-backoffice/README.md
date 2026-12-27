---
id: COMP-servico-backoffice
status: em implementação
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores, 03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md, 03-arquitetura/01-sistema/02-decisoes-adr/0069-catalogo-administrativo-unico-funcoes-do-backoffice-e-espelho-gerado.md, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [web-admin-app, mcp-backoffice, codigo/infra]
atualizado: 2026-12-23
---

# servico-backoffice

Funções próprias do backoffice ([ADR-0069](../../../03-arquitetura/01-sistema/02-decisoes-adr/0069-catalogo-administrativo-unico-funcoes-do-backoffice-e-espelho-gerado.md)): os operadores, no pool do Cognito, e o registro na trilha. Não lê nem escreve tabela de nenhum serviço.

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rotas | `/api/backoffice/v1/...` na API administrativa, atrás do autorizador do pool dos operadores. Sem domínio próprio em dev: vale a saída `ApiUrl` de `mfp-dev-backoffice-api` |
| RF | lado do serviço de `RF-BKO-ACESSO-003` a `-008` e de `RF-BKO-MCP-004` e `-007` |
| Código | [`codigo/servicos/servicos-cqrs/servico-backoffice`](../../../codigo/servicos/servicos-cqrs/servico-backoffice/README.md) |
| Contratos | seção Backoffice do [catálogo administrativo](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md). Feitos: `AdminGetMyOperator`, `AdminListOperators`, `AdminInviteOperator`, `AdminChangeOperatorRoles`, `AdminDeactivateOperator`, `AdminResetOperatorFactors`, `AdminSignOutEverywhere`, `AdminGetActionRequest`, `AdminApproveActionRequest`, `AdminListConnectedClients`, `AdminRevokeConnectedClient` |
| Infra | `mfp-<env>-backoffice-data` (tabelas `-control` e `-audit`) e `mfp-<env>-backoffice-api` (API HTTP e duas funções). Só em dev, como o pool (DEC-1012) |
| Dono / status | Guilherme / em implementação |

## Como funciona

1. O autorizador confere a assinatura e o cliente do token. O serviço lê o operador no pool **em toda chamada**: papel mudado vale na próxima, e operador desativado sai na hora.
2. A sessão vence 8 horas depois do login, em qualquer canal.
3. Papéis, motivo, confirmação e passkey recente de cada operação vêm do contrato (`x-admin`), não do código.
4. Todo command tem duas etapas: `dryRun` devolve o efeito e um `confirmationId` de uso único, válido por 5 minutos.
5. A trilha recebe um registro `requested` antes de o command agir e outro com o resultado. Sem trilha, nada muda e nenhum dado sai.
6. Redefinir os métodos recria a conta no Cognito, porque um administrador não consegue apagar a passkey de outra pessoa. O `operatorId` continua o mesmo (`custom:operator_id`). Convidar de novo um operador desativado usa o mesmo caminho (DEC-1018).
7. Cada login de um operador com um cliente é uma conexão, anotada a cada chamada. Desconectar vale na chamada seguinte, em todos os serviços (DEC-1465).

## Limites conhecidos

- **Passkeys e último acesso:** o Cognito não os informa a um administrador. São anotados quando o próprio operador abre uma sessão (`AdminGetMyOperator`).
- **Bloqueio por senha errada:** é o do próprio Cognito, que não o informa pela API. A lista de operadores não o mostra (DEC-1017).
- **Método do login:** o token não diz se foi passkey. "Passkey recente" confere só a hora do login (`auth_time`), que sempre tem dois fatores.
- **Redefinição interrompida:** se a conta for apagada e a recriação falhar, o operador some da lista. A saída é convidar de novo; a trilha guarda o pedido.
- **Limite por operador** (20 por segundo e 10.000 por dia): falta. Hoje só há o limite do estágio.
- **Aparelho do cliente:** nem o Cognito nem o cliente MCP o informam (DIV-1462).
- **Ainda não feitos:** consulta e exportação da trilha, e a cópia imutável na conta de segurança (DEC-1014).
