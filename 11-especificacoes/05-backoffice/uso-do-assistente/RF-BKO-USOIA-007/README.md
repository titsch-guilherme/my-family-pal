---
id: ESP-RF-BKO-USOIA-007
status: gerado
rf: RF-BKO-USOIA-007
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente]
afeta: [web-admin-app]
atualizado: 2026-12-23
---

# RF-BKO-USOIA-007 — Pausar e retomar o assistente de uma pessoa ou de uma família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-USOIA-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-007--pausar-e-retomar-o-assistente-de-uma-pessoa-ou-de-uma-família) · capacidade `uso-do-assistente` · revisão: aprovado em 2026-12-14-r05 · registro de validação: `06-qualidade/validacoes/05-backoffice/uso-do-assistente/RF-BKO-USOIA-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-AdminListAssistantControls` ([AdminListAssistantControls.v1.json](../../../../codigo/contratos/agent/admin/queries/AdminListAssistantControls.v1.json)), `CMD-AdminSuspendAssistant` ([AdminSuspendAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json)), `CMD-AdminResumeAssistant` ([AdminResumeAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[FichaFamilia](../../../../05-design/telas/3-aprovado/backoffice/FichaFamilia/README.md), [UsoDoAssistente](../../../../05-design/telas/3-aprovado/backoffice/UsoDoAssistente/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, DataTable, Field, InlineConfirm, NavigationRail, ProgressBar, SegmentedControl, Sheet, Snackbar, StatGroup
