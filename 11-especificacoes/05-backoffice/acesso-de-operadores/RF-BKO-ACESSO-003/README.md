---
id: ESP-RF-BKO-ACESSO-003
status: gerado
rf: RF-BKO-ACESSO-003
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [servico-backoffice, web-admin-app]
atualizado: 2026-12-28
---

# RF-BKO-ACESSO-003 — Um login para o frontend, a API e o MCP

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-ACESSO-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-003--um-login-para-o-frontend-a-api-e-o-mcp) · capacidade `acesso-de-operadores` · revisão: aprovado em 2026-12-28-r53 · registro de validação: `06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-backoffice` | [servico-backoffice.md](servico-backoffice.md) | implementada | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetMyOperator` ([AdminGetMyOperator.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-backoffice` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Entrar](../../../../05-design/telas/3-aprovado/backoffice/Entrar/README.md), [MinhaConta](../../../../05-design/telas/3-aprovado/backoffice/MinhaConta/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, DataTable, Field, NavigationRail, Sheet, Snackbar
