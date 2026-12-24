---
id: ESP-RF-IDF-AUTH-007
status: gerado
rf: RF-IDF-AUTH-007
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios]
atualizado: 2026-12-23
---

# RF-IDF-AUTH-007 — Login cancelado ou com falha

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-007](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-007--login-cancelado-ou-com-falha) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a atualizar | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | pronta |

## Contratos (costura entre componentes)

—

## Ordem e paralelismo

Sem contrato: os componentes (`app-android`, `app-ios`) são independentes entre si.

## Design

[Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md), [LoginComSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Banner, Button, Field
