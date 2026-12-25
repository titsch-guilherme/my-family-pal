---
id: ESP-RF-IDF-MEMBRO-005
status: gerado
rf: RF-IDF-MEMBRO-005
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-IDF-MEMBRO-005 — Uso do app pelo dependente com conta vinculada

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-MEMBRO-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-005--uso-do-app-pelo-dependente-com-conta-vinculada-decidido-em-2026-12-07-pq-026-revisto-em-2026-12-08) · capacidade `cadastro-de-membros` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | a atualizar | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

autorização `dependent` em todos os contratos

## Ordem e paralelismo

Sem contrato: os componentes (`servico-identidade-familia`, `app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md) · componentes do design system: Avatar, Badge, Button, Card, EmptyState, IconButton, ListItem, NavigationRail, Skeleton, TabBar, TopBar
