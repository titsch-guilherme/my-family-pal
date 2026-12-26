---
id: ESP-RF-IDF-SENHA-009
status: gerado
rf: RF-IDF-SENHA-009
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-IDF-SENHA-009 — Toggle no servidor e na interface, em dev e prod

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-SENHA-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-009--toggle-no-servidor-e-na-interface-em-dev-e-prod) · capacidade `autenticacao-email-senha` · revisão: aprovado em 2026-12-13-r24 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetFeatureFlags` ([GetFeatureFlags.v1.json](../../../../codigo/contratos/family/queries/GetFeatureFlags.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[CriarConta](../../../../05-design/telas/3-aprovado/identidade-e-familia/CriarConta/README.md), [Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md), [LoginComSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Banner, Button, Checkbox, Field, IconButton
