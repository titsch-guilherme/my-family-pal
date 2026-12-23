---
id: ESP-RF-BKO-ACESSO-007
status: gerado
rf: RF-BKO-ACESSO-007
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [web-admin-app]
atualizado: 2026-12-23
---

# RF-BKO-ACESSO-007 — Papel limita o que aparece e o que executa

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-ACESSO-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-007--papel-limita-o-que-aparece-e-o-que-executa) · capacidade `acesso-de-operadores` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetMyOperator` ([AdminGetMyOperator.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json)), `CMD-AdminChangeOperatorRoles` ([AdminChangeOperatorRoles.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Busca](../../../../05-design/telas/3-aprovado/backoffice/Busca/README.md), [Operadores](../../../../05-design/telas/3-aprovado/backoffice/Operadores/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Chip, DataTable, EmptyState, Field, InlineConfirm, NavigationRail, SegmentedControl, Sheet, Snackbar
