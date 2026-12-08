---
id: ESP-RF-IDF-FAMILIA-003
status: gerado
rf: RF-IDF-FAMILIA-003
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# RF-IDF-FAMILIA-003 — Nome da família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-FAMILIA-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-003--nome-da-família-decidido-em-2026-12-08-pq-032) · capacidade `gestao-de-familia` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/gestao-de-familia/RF-IDF-FAMILIA-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `api-agente` | [api-agente.md](api-agente.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-RenameFamily` ([RenameFamily.v1.json](../../../../codigo/contratos/family/commands/RenameFamily.v1.json)), `EVT-FamilyRenamed` ([FamilyRenamed.v1.json](../../../../codigo/contratos/family/events/FamilyRenamed.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[CriarFamilia](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarFamilia/README.md), [Familia](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Field, IconButton, ListItem, NavigationRail, ProgressBar, Sheet, Snackbar, TabBar, TopBar
