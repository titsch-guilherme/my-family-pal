---
id: ESP-RF-IA-MCP-006
status: gerado
rf: RF-IA-MCP-006
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp]
afeta: [api-agente, mcp-membros, app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# RF-IA-MCP-006 — O que foi feito por MCP aparece em "Ações do assistente"

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-MCP-006](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-006--o-que-foi-feito-por-mcp-aparece-em-ações-do-assistente) · capacidade `acesso-por-mcp` · revisão: aprovado em 2026-12-22-r09 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |
| `mcp-membros` | [mcp-membros.md](mcp-membros.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-ListMyAssistantActions` ([ListMyAssistantActions.v1.json](../../../../codigo/contratos/agent/queries/ListMyAssistantActions.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `api-agente`, `mcp-membros`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[AcoesDoAssistente](../../../../05-design/telas/3-aprovado/assistente-ia/AcoesDoAssistente/README.md) · componentes do design system: Badge, EmptyState, IconButton, ListItem, NavigationRail, TopBar
