---
id: ESP-RF-IDF-MEMBRO-007
status: gerado
rf: RF-IDF-MEMBRO-007
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# RF-IDF-MEMBRO-007 — Converter perfil de dependente em adulto

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-MEMBRO-007](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-007--converter-perfil-de-dependente-em-adulto-decidido-em-2026-12-08-pq-027) · capacidade `cadastro-de-membros` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `api-agente` | [api-agente.md](api-agente.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-ConvertDependentToAdult` ([ConvertDependentToAdult.v1.json](../../../../codigo/contratos/family/commands/ConvertDependentToAdult.v1.json)), `EVT-DependentConvertedToAdult` ([DependentConvertedToAdult.v1.json](../../../../codigo/contratos/family/events/DependentConvertedToAdult.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) · componentes do design system: Avatar, Badge, Button, Card, Field, IconButton, ListItem, NavigationRail, Sheet, Snackbar, TopBar
