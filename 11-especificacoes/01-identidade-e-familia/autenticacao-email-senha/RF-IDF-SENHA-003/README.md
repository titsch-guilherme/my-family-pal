---
id: ESP-RF-IDF-SENHA-003
status: gerado
rf: RF-IDF-SENHA-003
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-IDF-SENHA-003 — Entrar com e-mail e senha

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-SENHA-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-003--entrar-com-e-mail-e-senha) · capacidade `autenticacao-email-senha` · revisão: aprovado em 2026-12-13-r24 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

— (Cognito)

## Ordem e paralelismo

Sem contrato: os componentes (`servico-identidade-familia`, `app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[AceitarConvite](../../../../05-design/telas/3-aprovado/identidade-e-familia/AceitarConvite/README.md), [Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md), [LoginComSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Avatar, Banner, Button, EmptyState, Field, ProgressBar, Sheet
