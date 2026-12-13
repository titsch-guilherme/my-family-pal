---
id: UA-BKO-VISAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# uso-via-assistente — visao-do-usuario-e-da-familia

**Assistente da família:** nenhuma ferramenta (decidido em 2026-12-07, IA-P-12).

**Canal de IA do backoffice (servidor MCP):** cada consulta da ficha é uma ferramenta, com as mesmas regras de papel, motivo e dado escondido (`RF-BKO-MCP-002`, `-005`). O motivo é um parâmetro obrigatório nas ferramentas que leem dados de uma família.

| Ferramenta MCP | Operação da API de gestão | Papel | Observação |
|---|---|---|---|
| `search_accounts` | `QRY-AdminSearchAccounts` | Suporte, Admin, Leitura | termo nunca vai para logs operacionais |
| `get_user` | `QRY-AdminGetUser` | Suporte, Admin, Leitura | pede `reason` |
| `get_family` | `QRY-AdminGetFamily` | Suporte, Admin, Leitura | pede `reason` |
| `get_member_data` | `QRY-AdminGetMemberData` (por módulo) | Suporte, Admin, Leitura | dado sensível volta escondido |
| `reveal_sensitive_data` | `CMD-AdminRevealSensitiveData` | Suporte, Admin | pede `reason`; vale 30 minutos |
| `get_family_timeline` | `QRY-AdminGetFamilyTimeline` | Suporte, Admin, Leitura | sem valores sensíveis |

Nomes provisórios até o catálogo administrativo (ADR-0061). Exemplo de pedido: "qual é a situação da família do guilherme@exemplo.com? motivo: caso 1234" → o cliente chama `search_accounts` e `get_family` e resume a família, sem revelar dado de saúde.
