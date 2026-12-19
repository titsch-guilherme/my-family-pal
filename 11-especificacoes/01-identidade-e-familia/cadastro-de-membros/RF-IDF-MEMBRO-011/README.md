---
id: ESP-RF-IDF-MEMBRO-011
status: gerado
rf: RF-IDF-MEMBRO-011
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# RF-IDF-MEMBRO-011 — Idioma do app escolhido pelo usuário

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-MEMBRO-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-011--idioma-do-app-escolhido-pelo-usuário) · capacidade `cadastro-de-membros` · revisão: aprovado em 2026-12-17-r28 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-011.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a atualizar | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-UpdateMyPreferences` ([UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json)), `QRY-GetMyPreferences` ([GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md), [PerfilAdulto](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md), [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
