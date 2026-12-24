---
id: ESP-RF-IDF-AUTH-012
status: gerado
rf: RF-IDF-AUTH-012
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-IDF-AUTH-012 — Conta bloqueada

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-012](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-012--conta-bloqueada) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-24-r33 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-012.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

— (recusa `403 account-blocked` de qualquer contrato; recusa do Cognito no login)

## Ordem e paralelismo

Sem contrato: os componentes (`app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[ContaBloqueada](../../../../05-design/telas/3-aprovado/identidade-e-familia/ContaBloqueada/README.md) · componentes do design system: Button, EmptyState, IconButton, Snackbar
