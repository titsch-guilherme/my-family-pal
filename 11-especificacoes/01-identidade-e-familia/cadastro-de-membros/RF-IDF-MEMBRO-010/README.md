---
id: ESP-RF-IDF-MEMBRO-010
status: gerado
rf: RF-IDF-MEMBRO-010
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# RF-IDF-MEMBRO-010 — Ações conforme papel, em todos os canais

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-MEMBRO-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-010--ações-conforme-papel-em-todos-os-canais) · capacidade `cadastro-de-membros` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-010.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

autorização em todos os CMD/QRY

## Ordem e paralelismo

Sem contrato: os componentes (`servico-identidade-familia`, `app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[PerfilAdulto](../../../../05-design/telas/2-em-revisao/identidade-e-familia/PerfilAdulto/README.md) · fluxos: [04-perfil-sair-e-excluir-conta](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/04-perfil-sair-e-excluir-conta/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Field, IconButton, NavigationRail, Sheet, TopBar
