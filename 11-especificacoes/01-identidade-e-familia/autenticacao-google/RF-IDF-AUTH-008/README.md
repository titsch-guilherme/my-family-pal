---
id: ESP-RF-IDF-AUTH-008
status: gerado
rf: RF-IDF-AUTH-008
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# RF-IDF-AUTH-008 — Sair da conta

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-008--sair-da-conta) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-008.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

—

## Ordem e paralelismo

Sem contrato: os componentes (`app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[CriarFamilia](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarFamilia/README.md), [PerfilAdulto](../../../../05-design/telas/2-em-revisao/identidade-e-familia/PerfilAdulto/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md), [04-perfil-sair-e-excluir-conta](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/04-perfil-sair-e-excluir-conta/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Field, IconButton, NavigationRail, ProgressBar, Sheet, TopBar
