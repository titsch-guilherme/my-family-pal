---
id: ESP-RF-IDF-CONVITE-015
status: gerado
rf: RF-IDF-CONVITE-015
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [web-app]
atualizado: 2026-12-10
---

# RF-IDF-CONVITE-015 — Compartilhar convite no web-app

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-CONVITE-015](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-015--compartilhar-convite-no-web-app-decidido-em-2026-12-08-pq-035) · capacidade `convites` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-015.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-CreateInvite` ([CreateInvite.v1.json](../../../../codigo/contratos/family/commands/CreateInvite.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Compartilhar](../../../../05-design/telas/2-em-revisao/identidade-e-familia/Compartilhar/README.md) · componentes do design system: ActionDock, Avatar, Badge, Button, Field, IconButton, ListItem, NavigationRail, Sheet, Snackbar, TopBar
