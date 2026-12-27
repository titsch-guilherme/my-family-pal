---
id: UA-BKO-ACESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# uso-via-assistente — acesso-de-operadores

**Assistente da família:** nenhuma ferramenta. Operadores não usam o assistente da família (decidido em 2026-12-07, IA-P-12) e o `api-agente` nunca recebe token do pool do backoffice.

**Canal de IA do backoffice (servidor MCP):** o login em si não é ferramenta; o cliente MCP entra pelo fluxo OAuth do `RF-BKO-MCP-001` (FL-BKO-ACESSO-03). A gestão de operadores tem ferramentas, porque o MCP tem paridade total (`RF-BKO-MCP-002`):

| Ferramenta MCP | Operação da API de gestão | Papel | Confirmação |
|---|---|---|---|
| `list_operators` | `QRY-AdminListOperators` | Admin da plataforma | — |
| `invite_operator` | `CMD-AdminInviteOperator` | Admin da plataforma | duas etapas + passkey |
| `change_operator_roles` | `CMD-AdminChangeOperatorRoles` | Admin da plataforma | duas etapas + passkey |
| `deactivate_operator` | `CMD-AdminDeactivateOperator` | Admin da plataforma | duas etapas + passkey |
| `reset_operator_factors` | `CMD-AdminResetOperatorFactors` | Admin da plataforma | duas etapas + passkey |
| `sign_out_everywhere` | `CMD-AdminSignOutEverywhere` (do próprio operador) | todos | duas etapas |
| — (só o painel) | `QRY-AdminListMyPasskeys`, `CMD-AdminRemoveMyPasskey` (do próprio operador) | todos | duas etapas + passkey para remover |

As passkeys do operador ficam só no painel: o login só as mostra e apaga com o token do próprio painel, e um cliente de IA não deve mexer no que protege o login (`DEC-1414`).

Os nomes das operações são **provisórios** até o catálogo administrativo entrar em `03-arquitetura/01-sistema/03-cqrs-e-eventos` (ADR-0061). Exemplo de pedido: "convide a bia@my-family-pal.com como suporte" → o cliente mostra a prévia e só convida depois da confirmação.
