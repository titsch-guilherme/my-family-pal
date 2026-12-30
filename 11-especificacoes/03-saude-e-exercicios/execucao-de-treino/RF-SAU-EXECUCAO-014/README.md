---
id: ESP-RF-SAU-EXECUCAO-014
status: gerado
rf: RF-SAU-EXECUCAO-014
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-30
---

# RF-SAU-EXECUCAO-014 — Escolher o som do fim do descanso

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXECUCAO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-014--escolher-o-som-do-fim-do-descanso) · capacidade `execucao-de-treino` · revisão: aprovado em 2026-12-19-r29 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-014.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-UpdateMyPreferences` ([UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json)), `QRY-GetMyPreferences` ([GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json)), `EVT-UserPreferencesUpdated` ([UserPreferencesUpdated.v1.json](../../../../codigo/contratos/family/events/UserPreferencesUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) · componentes do design system: Button, Checkbox, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, TopBar
