---
id: ESP-RF-BKO-USOIA-005
status: gerado
rf: RF-BKO-USOIA-005
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente]
afeta: [web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-USOIA-005 — Ver o consumo do assistente por família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-USOIA-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-005--ver-o-consumo-do-assistente-por-família) · capacidade `uso-do-assistente` · revisão: aprovado em 2026-12-23-r09 · registro de validação: `06-qualidade/validacoes/05-backoffice/uso-do-assistente/RF-BKO-USOIA-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetAssistantUsage` ([AdminGetAssistantUsage.v1.json](../../../../codigo/contratos/agent/admin/queries/AdminGetAssistantUsage.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[FichaFamilia](../../../../05-design/telas/3-aprovado/backoffice/FichaFamilia/README.md), [UsoDoAssistente](../../../../05-design/telas/3-aprovado/backoffice/UsoDoAssistente/README.md) · fluxos: [03-calibrar-assistente](../../../../05-design/fluxos/3-aprovado/backoffice/03-calibrar-assistente/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, DataTable, Field, InlineConfirm, NavigationRail, ProgressBar, SegmentedControl, Sheet, Snackbar, StatGroup
