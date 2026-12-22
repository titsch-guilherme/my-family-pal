---
id: ESP-RF-IA-MCP-001
status: gerado
rf: RF-IA-MCP-001
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# RF-IA-MCP-001 — Só o membro liberado usa o MCP

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-MCP-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-001--só-o-membro-liberado-usa-o-mcp) · capacidade `acesso-por-mcp` · revisão: aprovado em 2026-12-22-r09 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

—

## Ordem e paralelismo

Sem contrato: os componentes (`servico-identidade-familia`, `app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[ConexaoMcp](../../../../05-design/telas/3-aprovado/assistente-ia/ConexaoMcp/README.md) · componentes do design system: ActionDock, Banner, Button, Card, EmptyState, Field, ListItem, NavigationRail, Snackbar, TopBar
