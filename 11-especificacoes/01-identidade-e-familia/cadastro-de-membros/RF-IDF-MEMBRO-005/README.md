---
id: ESP-RF-IDF-MEMBRO-005
status: gerado
rf: RF-IDF-MEMBRO-005
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios]
atualizado: 2026-12-08
---

# RF-IDF-MEMBRO-005 — Uso do app pelo dependente com conta vinculada

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-MEMBRO-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-005--uso-do-app-pelo-dependente-com-conta-vinculada-decidido-em-2026-12-07-pq-026-revisto-em-2026-12-08) · capacidade `cadastro-de-membros` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `api-agente` | [api-agente.md](api-agente.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |

## Contratos (costura entre componentes)

autorização `dependent` em todos os contratos

## Ordem e paralelismo

Sem contrato: os componentes (`servico-identidade-familia`, `api-agente`, `app-android`, `app-ios`) são independentes entre si.

## Design

[InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, EmptyState, Field, IconButton, ListItem, NavigationRail, Snackbar, TabBar, TopBar
