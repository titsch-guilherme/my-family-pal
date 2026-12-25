---
id: ESP-RF-BKO-MCP-004
status: gerado
rf: RF-BKO-MCP-004
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-MCP-004 — Confirmação em duas etapas para o que muda dados

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-MCP-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-004--confirmação-em-duas-etapas-para-o-que-muda-dados) · capacidade `servidor-mcp` · revisão: aprovado em 2026-12-24-r50 · registro de validação: `06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `mcp-backoffice` | [mcp-backoffice.md](mcp-backoffice.md) | em implementação | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-AdminBlockUser` ([AdminBlockUser.v1.json](../../../../codigo/contratos/family/admin/commands/AdminBlockUser.v1.json)), `CMD-AdminRemoveMember` ([AdminRemoveMember.v1.json](../../../../codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `mcp-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Entrar](../../../../05-design/telas/3-aprovado/backoffice/Entrar/README.md) · componentes do design system: Badge, Banner, Button, Card, Field, Sheet
