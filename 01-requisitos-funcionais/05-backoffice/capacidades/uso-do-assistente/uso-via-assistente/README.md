---
id: UA-BKO-USOIA
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-14
---

# uso-via-assistente — uso-do-assistente

**Assistente da família:** nenhuma ferramenta (IA-P-12). A pessoa só vê o aviso do `RF-IA-CONVERSA-012`.

**Canal de IA do backoffice (servidor MCP):**

| Ferramenta MCP | Operação da API de gestão | Papel |
|---|---|---|
| `get_assistant_usage_settings` | `QRY-AdminGetAssistantUsageSettings` | Admin, Suporte, Leitura |
| `set_assistant_monthly_cap` | `CMD-AdminSetAssistantMonthlyCap` (duas etapas, passkey) | Admin da plataforma |
| `set_family_assistant_cap_exception` | `CMD-AdminSetFamilyAssistantCapException` (duas etapas, passkey) | Admin da plataforma |
| `remove_family_assistant_cap_exception` | `CMD-AdminRemoveFamilyAssistantCapException` (duas etapas) | Admin da plataforma |
| `set_assistant_request_limits` | `CMD-AdminSetAssistantRequestLimits` (duas etapas, passkey) | Admin da plataforma |
| `get_assistant_usage` | `QRY-AdminGetAssistantUsage` (por família ou ranking do mês) | Admin, Suporte, Leitura |
| `list_assistant_setting_changes` | `QRY-AdminListAssistantSettingChanges` | Admin, Suporte, Leitura |
| `list_assistant_controls` | `QRY-AdminListAssistantControls` (pausas, alertas e confirmações a mais em vigor) | Admin, Suporte, Leitura |
| `suspend_assistant` | `CMD-AdminSuspendAssistant` (duas etapas, passkey) | Admin da plataforma |
| `resume_assistant` | `CMD-AdminResumeAssistant` (duas etapas, passkey) | Admin da plataforma |
| `set_tool_confirmation_override` | `CMD-AdminSetToolConfirmationOverride` (duas etapas, passkey; só sobe o nível) | Admin da plataforma |
| `remove_tool_confirmation_override` | `CMD-AdminRemoveToolConfirmationOverride` (duas etapas, passkey) | Admin da plataforma |

Nomes provisórios até o catálogo administrativo (ADR-0061). Exemplo de pedido: "quais famílias estão acima de 80% do teto este mês?".
