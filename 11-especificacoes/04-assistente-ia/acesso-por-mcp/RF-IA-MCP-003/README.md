---
id: ESP-RF-IA-MCP-003
status: gerado
rf: RF-IA-MCP-003
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp]
afeta: [servico-identidade-familia, mcp-membros, app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# RF-IA-MCP-003 — Aviso e aceite antes de conectar

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-MCP-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-003--aviso-e-aceite-antes-de-conectar) · capacidade `acesso-por-mcp` · revisão: aprovado em 2026-12-22-r09 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a atualizar | pronta |
| `mcp-membros` | [mcp-membros.md](mcp-membros.md) | a atualizar | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a atualizar | pronta |

## Contratos (costura entre componentes)

`QRY-GetMyMcpAccess` ([GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json)), `CMD-AcceptMcpNotice` ([AcceptMcpNotice.v1.json](../../../../codigo/contratos/family/commands/AcceptMcpNotice.v1.json)), `CMD-WithdrawMcpNotice` ([WithdrawMcpNotice.v1.json](../../../../codigo/contratos/family/commands/WithdrawMcpNotice.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `mcp-membros`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[ConexaoMcp](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/README.md) · componentes do design system: ActionDock, Banner, Button, Card, EmptyState, Field, ListItem, NavigationRail, Snackbar, TopBar
