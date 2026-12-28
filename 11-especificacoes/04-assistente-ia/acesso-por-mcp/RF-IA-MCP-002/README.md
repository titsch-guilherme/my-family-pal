---
id: ESP-RF-IA-MCP-002
status: gerado
rf: RF-IA-MCP-002
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp]
afeta: [servico-identidade-familia, mcp-membros, app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# RF-IA-MCP-002 — Conectar um cliente de IA com a conta do app

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-MCP-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-002--conectar-um-cliente-de-ia-com-a-conta-do-app) · capacidade `acesso-por-mcp` · revisão: aprovado em 2026-12-22-r11 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | em implementação | pronta |
| `mcp-membros` | [mcp-membros.md](mcp-membros.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetMyMcpAccess` ([GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `mcp-membros`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[ConexaoMcp](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/README.md), [HistoricoConversas](../../../../05-design/telas/3-aprovado/assistente-ia/HistoricoConversas/README.md) · componentes do design system: ActionDock, Banner, Button, Card, EmptyState, Field, IconButton, ListItem, NavigationRail, Snackbar, TabBar, TopBar
