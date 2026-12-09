---
id: ESP-RF-IDF-AUTH-006
status: gerado
rf: RF-IDF-AUTH-006
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios]
atualizado: 2026-12-09
---

# RF-IDF-AUTH-006 — Sessão mantida entre aberturas

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-006--sessão-mantida-entre-aberturas) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |

## Contratos (costura entre componentes)

— (refresh do Cognito)

## Ordem e paralelismo

Sem contrato: os componentes (`app-android`, `app-ios`) são independentes entre si.

## Design

[Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Banner, Button
